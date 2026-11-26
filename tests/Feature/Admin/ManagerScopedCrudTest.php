<?php

use App\Models\City;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * A city manager only sees and changes the records of their city: a record of another city does not
 * exist for them (404), and a form that names another city fails on `city_id`. The admin keeps doing
 * everything, as before.
 */
function crudTestCity(string $name, string $ibge): City
{
    return City::create([
        'name' => $name,
        'codigo_ibge' => $ibge,
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
}

function crudTestSpot(City $city, string $name): Spot
{
    return Spot::create([
        'city_id' => $city->id, 'name' => $name, 'type' => 'Natureza',
        'address' => 'Rua 1', 'lat' => '-29.6', 'lng' => '-53.2', 'show' => true,
    ]);
}

function crudTestOperator(City $city, string $name): Operator
{
    return Operator::create([
        'city_id' => $city->id, 'name' => $name, 'address' => 'Rua 2',
        'type' => 'Agência', 'show' => true, 'is_active' => true,
    ]);
}

beforeEach(function () {
    $this->cityA = crudTestCity('Agudo', '4300109');
    $this->cityB = crudTestCity('Ivorá', '4310702');

    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->manager = User::factory()->create(['role' => 'manager', 'city_id' => $this->cityA->id]);

    $this->spotA = crudTestSpot($this->cityA, 'Cascata de Agudo');
    $this->spotB = crudTestSpot($this->cityB, 'Morro de Ivorá');
    $this->operatorA = crudTestOperator($this->cityA, 'Agência Agudo');
    $this->operatorB = crudTestOperator($this->cityB, 'Agência Ivorá');
});

function spotPayload(City $city, array $extra = []): array
{
    return array_merge([
        'city_id' => $city->public_id, 'name' => 'Ponto novo', 'type' => 'Natureza',
        'address' => 'Rua 3', 'lat' => '-29.7', 'lng' => '-53.3',
    ], $extra);
}

function operatorPayload(City $city, array $extra = []): array
{
    return array_merge([
        'city_id' => $city->public_id, 'name' => 'Prestador novo', 'address' => 'Rua 4', 'type' => 'Pousada',
    ], $extra);
}

// --- Spots -------------------------------------------------------------------------------------

test('the manager lists only the spots of their city', function () {
    $spots = $this->actingAs($this->manager)->get(route('AllSpotsPage'))->assertOk()
        ->viewData('page')['props']['spots'];

    expect(collect($spots)->pluck('name')->all())->toBe(['Cascata de Agudo']);
});

test('the manager forms offer only their city, and another city spot does not exist', function () {
    $create = $this->actingAs($this->manager)->get(route('SpotCreatePage'))->assertOk()
        ->viewData('page')['props']['cities'];
    $edit = $this->actingAs($this->manager)->get(route('SpotEditPage', ['public_id' => $this->spotA->public_id]))->assertOk()
        ->viewData('page')['props']['cities'];

    expect(collect($create)->pluck('name')->all())->toBe(['Agudo'])
        ->and(collect($edit)->pluck('name')->all())->toBe(['Agudo']);

    $this->actingAs($this->manager)->get(route('SpotEditPage', ['public_id' => $this->spotB->public_id]))->assertNotFound();
});

test('the manager creates a spot in their city and not in another one', function () {
    $this->actingAs($this->manager)->post(route('createSpot'), spotPayload($this->cityA))
        ->assertRedirect(route('AllSpotsPage'));
    expect(Spot::where('name', 'Ponto novo')->value('city_id'))->toBe($this->cityA->id);

    $this->actingAs($this->manager)->post(route('createSpot'), spotPayload($this->cityB, ['name' => 'Ponto de fora']))
        ->assertSessionHasErrors('city_id');
    expect(Spot::where('name', 'Ponto de fora')->exists())->toBeFalse();
});

test('the manager edits a spot by record and city', function (string $record, string $city, string $result) {
    $spot = $record === 'A' ? $this->spotA : $this->spotB;
    $before = $spot->fresh()->only(['name', 'city_id']);

    $response = $this->actingAs($this->manager)->post(route('editSpot'), spotPayload(
        $city === 'A' ? $this->cityA : $this->cityB,
        ['public_id' => $spot->public_id, 'name' => 'Nome editado'],
    ));

    if ($result === 'saves') {
        $response->assertRedirect(route('AllSpotsPage'));
        expect($spot->fresh()->name)->toBe('Nome editado');

        return;
    }

    $result === 'not found' ? $response->assertNotFound() : $response->assertSessionHasErrors('city_id');
    expect($spot->fresh()->only(['name', 'city_id']))->toBe($before);
})->with([
    'record A, city A' => ['A', 'A', 'saves'],
    'record A, city B' => ['A', 'B', 'city error'],
    'record B, city A' => ['B', 'A', 'not found'],
    'record B, city B' => ['B', 'B', 'city error'],
]);

test('the manager cannot delete a spot of another city', function () {
    $this->actingAs($this->manager)->delete(route('deleteSpot', ['public_id' => $this->spotB->public_id]))->assertNotFound();
    expect(Spot::whereKey($this->spotB->id)->exists())->toBeTrue();

    $this->actingAs($this->manager)->delete(route('deleteSpot', ['public_id' => $this->spotA->public_id]))->assertRedirect();
    expect(Spot::whereKey($this->spotA->id)->exists())->toBeFalse();
});

test('the admin still edits and deletes a spot of any city', function () {
    $this->actingAs($this->admin)->post(route('editSpot'), spotPayload($this->cityA, [
        'public_id' => $this->spotB->public_id, 'name' => 'Movido pelo admin',
    ]))->assertRedirect(route('AllSpotsPage'));
    expect($this->spotB->fresh()->only(['name', 'city_id']))->toBe(['name' => 'Movido pelo admin', 'city_id' => $this->cityA->id]);

    $this->actingAs($this->admin)->delete(route('deleteSpot', ['public_id' => $this->spotB->public_id]))->assertRedirect();
    expect(Spot::whereKey($this->spotB->id)->exists())->toBeFalse();

    $cities = $this->actingAs($this->admin)->get(route('SpotCreatePage'))->viewData('page')['props']['cities'];
    expect($cities)->toHaveCount(2);
});

test('the admin does every manager-refused case with city B', function () {
    $spots = $this->actingAs($this->admin)->get(route('AllSpotsPage'))->viewData('page')['props']['spots'];
    $providers = $this->actingAs($this->admin)->get(route('AllTourismProvidersPage'))->viewData('page')['props']['providers'];
    expect(collect($spots)->pluck('name')->sort()->values()->all())->toBe(['Cascata de Agudo', 'Morro de Ivorá'])
        ->and(collect($providers)->pluck('name')->sort()->values()->all())->toBe(['Agência Agudo', 'Agência Ivorá']);

    foreach ([
        route('SpotEditPage', ['public_id' => $this->spotB->public_id]),
        route('EditTourismProviderPage', ['public_id' => $this->operatorB->public_id]),
    ] as $page) {
        expect($this->actingAs($this->admin)->get($page)->assertOk()->viewData('page')['props']['cities'])->toHaveCount(2);
    }

    $this->actingAs($this->admin)->post(route('createSpot'), spotPayload($this->cityB, ['name' => 'Ponto do admin em B']))
        ->assertRedirect(route('AllSpotsPage'));
    $this->actingAs($this->admin)->post(route('createTourismProvider'), operatorPayload($this->cityB, ['name' => 'Prestador do admin em B']))
        ->assertRedirect(route('AllTourismProvidersPage'));
    expect(Spot::where('name', 'Ponto do admin em B')->value('city_id'))->toBe($this->cityB->id)
        ->and(Operator::where('name', 'Prestador do admin em B')->value('city_id'))->toBe($this->cityB->id);

    $this->actingAs($this->admin)->post(route('editSpot'), spotPayload($this->cityB, [
        'public_id' => $this->spotB->public_id, 'name' => 'Ponto B editado',
    ]))->assertRedirect(route('AllSpotsPage'));
    $this->actingAs($this->admin)->post(route('editTourismProvider'), operatorPayload($this->cityB, [
        'public_id' => $this->operatorB->public_id, 'name' => 'Prestador B editado',
    ]))->assertRedirect(route('AllTourismProvidersPage'));
    expect($this->spotB->fresh()->name)->toBe('Ponto B editado')
        ->and($this->operatorB->fresh()->name)->toBe('Prestador B editado');

    $this->actingAs($this->admin)->post(route('rejectTourismProvider'), ['public_id' => $this->operatorB->public_id])->assertRedirect();
    expect((bool) $this->operatorB->fresh()->is_active)->toBeFalse();
    $this->actingAs($this->admin)->post(route('approveTourismProvider'), ['public_id' => $this->operatorB->public_id])->assertRedirect();
    expect((bool) $this->operatorB->fresh()->is_active)->toBeTrue();
    $this->actingAs($this->admin)->post(route('hideTourismProvider'), ['public_id' => $this->operatorB->public_id])->assertRedirect();
    $this->actingAs($this->admin)->post(route('showTourismProvider'), ['public_id' => $this->operatorB->public_id])->assertRedirect();
    expect((bool) $this->operatorB->fresh()->show)->toBeTrue();
});

// --- Operators ---------------------------------------------------------------------------------

test('the manager lists only the operators of their city, and another city operator does not exist', function () {
    $providers = $this->actingAs($this->manager)->get(route('AllTourismProvidersPage'))->assertOk()
        ->viewData('page')['props']['providers'];
    expect(collect($providers)->pluck('name')->all())->toBe(['Agência Agudo']);

    $create = $this->actingAs($this->manager)->get(route('CreateTourismProviderPage'))->viewData('page')['props']['cities'];
    $edit = $this->actingAs($this->manager)->get(route('EditTourismProviderPage', ['public_id' => $this->operatorA->public_id]))
        ->viewData('page')['props']['cities'];
    expect(collect($create)->pluck('name')->all())->toBe(['Agudo'])
        ->and(collect($edit)->pluck('name')->all())->toBe(['Agudo']);

    $this->actingAs($this->manager)->get(route('EditTourismProviderPage', ['public_id' => $this->operatorB->public_id]))->assertNotFound();
});

test('the manager creates an operator in their city and not in another one', function () {
    $this->actingAs($this->manager)->post(route('createTourismProvider'), operatorPayload($this->cityA))
        ->assertRedirect(route('AllTourismProvidersPage'));
    expect(Operator::where('name', 'Prestador novo')->value('city_id'))->toBe($this->cityA->id);

    $this->actingAs($this->manager)->post(route('createTourismProvider'), operatorPayload($this->cityB, ['name' => 'Prestador de fora']))
        ->assertSessionHasErrors('city_id');
    expect(Operator::where('name', 'Prestador de fora')->exists())->toBeFalse();
});

test('the manager edits an operator by record and city', function (string $record, string $city, string $result) {
    $operator = $record === 'A' ? $this->operatorA : $this->operatorB;
    $before = $operator->fresh()->only(['name', 'city_id']);

    $response = $this->actingAs($this->manager)->post(route('editTourismProvider'), operatorPayload(
        $city === 'A' ? $this->cityA : $this->cityB,
        ['public_id' => $operator->public_id, 'name' => 'Nome editado'],
    ));

    if ($result === 'saves') {
        $response->assertRedirect(route('AllTourismProvidersPage'));
        expect($operator->fresh()->name)->toBe('Nome editado');

        return;
    }

    $result === 'not found' ? $response->assertNotFound() : $response->assertSessionHasErrors('city_id');
    expect($operator->fresh()->only(['name', 'city_id']))->toBe($before);
})->with([
    'record A, city A' => ['A', 'A', 'saves'],
    'record A, city B' => ['A', 'B', 'city error'],
    'record B, city A' => ['B', 'A', 'not found'],
    'record B, city B' => ['B', 'B', 'city error'],
]);

test('the manager cannot act on an operator of another city', function (string $route) {
    $before = $this->operatorB->fresh()->only(['is_active', 'show']);

    $this->actingAs($this->manager)->post(route($route), ['public_id' => $this->operatorB->public_id])->assertNotFound();

    expect($this->operatorB->fresh()->only(['is_active', 'show']))->toBe($before);
})->with(['approveTourismProvider', 'rejectTourismProvider', 'showTourismProvider', 'hideTourismProvider']);

test('the manager acts on an operator of their city', function () {
    $this->actingAs($this->manager)->post(route('hideTourismProvider'), ['public_id' => $this->operatorA->public_id])->assertRedirect();
    $this->actingAs($this->manager)->post(route('rejectTourismProvider'), ['public_id' => $this->operatorA->public_id])->assertRedirect();

    $operator = $this->operatorA->fresh();
    expect((bool) $operator->is_active)->toBeFalse()
        ->and((bool) $operator->show)->toBeFalse();
});

test('the manager cannot delete an operator of another city', function () {
    $this->actingAs($this->manager)->delete(route('deleteTourismProvider', ['public_id' => $this->operatorB->public_id]))->assertNotFound();
    expect(Operator::whereKey($this->operatorB->id)->exists())->toBeTrue();
});

test('the admin still acts on and deletes an operator of any city', function () {
    $this->actingAs($this->admin)->post(route('hideTourismProvider'), ['public_id' => $this->operatorB->public_id])->assertRedirect();
    expect((bool) $this->operatorB->fresh()->show)->toBeFalse();

    $this->actingAs($this->admin)->delete(route('deleteTourismProvider', ['public_id' => $this->operatorB->public_id]))->assertRedirect();
    expect(Operator::whereKey($this->operatorB->id)->exists())->toBeFalse();
});

// --- Publications ------------------------------------------------------------------------------

function crudTestPublication(?City $city, string $title): Publication
{
    return Publication::create([
        'title' => $title, 'description' => 'Resumo', 'type' => 'Boletim',
        'file_path' => 'publications/x.pdf', 'city_id' => $city?->id,
    ]);
}

function publishPayload(?City $city, array $extra = []): array
{
    return array_merge([
        'title' => 'Boletim novo',
        'description' => 'Resumo do boletim',
        'file' => UploadedFile::fake()->create('boletim.pdf', 10, 'application/pdf'),
        'city_id' => $city?->public_id,
    ], $extra);
}

function publicationFixtures(object $test): void
{
    Storage::fake('public');

    $test->publicationA = crudTestPublication($test->cityA, 'Boletim de Agudo');
    $test->publicationB = crudTestPublication($test->cityB, 'Boletim de Ivorá');
    $test->publicationRegional = crudTestPublication(null, 'Boletim regional');

    $test->pending = User::factory()->create(['role' => 'pending_researcher']);
    $test->researcher = User::factory()->create(['role' => 'researcher']);
}

test('the manager lists only the publications of their city and every researcher', function () {
    publicationFixtures($this);

    $props = $this->actingAs($this->manager)->get(route('AllResearchsPage'))->assertOk()->viewData('page')['props'];

    expect(collect($props['publications'])->pluck('title')->all())->toBe(['Boletim de Agudo'])
        ->and(collect($props['researchers'])->pluck('public_id')->sort()->values()->all())
        ->toBe(collect([$this->pending->public_id, $this->researcher->public_id])->sort()->values()->all());

    $cities = $this->actingAs($this->manager)->get(route('ResearchPublishPage'))->viewData('page')['props']['cities'];
    expect(collect($cities)->pluck('name')->all())->toBe(['Agudo']);

    $this->actingAs($this->manager)->get(route('ResearchEditPage', ['public_id' => $this->publicationB->public_id]))->assertNotFound();
});

test('the manager publishes only with their city', function (?string $city, bool $saves) {
    publicationFixtures($this);
    $target = match ($city) {
        'A' => $this->cityA,
        'B' => $this->cityB,
        default => null,
    };

    $response = $this->actingAs($this->manager)->post(route('ResearchPublishPost'), publishPayload($target));

    if ($saves) {
        $response->assertRedirect(route('AllResearchsPage'));
        expect(Publication::where('title', 'Boletim novo')->value('city_id'))->toBe($this->cityA->id);

        return;
    }

    $response->assertSessionHasErrors('city_id');
    expect(Publication::where('title', 'Boletim novo')->exists())->toBeFalse();
})->with([
    'city A' => ['A', true],
    'city B' => ['B', false],
    'no city' => [null, false],
]);

test('the manager edits a publication by record and city', function (string $record, string $city, string $result) {
    publicationFixtures($this);
    $publication = $record === 'A' ? $this->publicationA : $this->publicationB;
    $before = $publication->fresh()->only(['title', 'city_id']);

    $response = $this->actingAs($this->manager)->post(route('editResearch'), [
        'public_id' => $publication->public_id,
        'title' => 'Título editado',
        'description' => 'Resumo',
        'city_id' => ($city === 'A' ? $this->cityA : $this->cityB)->public_id,
    ]);

    if ($result === 'saves') {
        $response->assertRedirect(route('AllResearchsPage'));
        expect($publication->fresh()->only(['title', 'city_id']))->toBe(['title' => 'Título editado', 'city_id' => $this->cityA->id]);

        return;
    }

    $result === 'not found' ? $response->assertNotFound() : $response->assertSessionHasErrors('city_id');
    expect($publication->fresh()->only(['title', 'city_id']))->toBe($before);
})->with([
    'record A, city A' => ['A', 'A', 'saves'],
    'record A, city B' => ['A', 'B', 'city error'],
    'record B, city A' => ['B', 'A', 'not found'],
    'record B, city B' => ['B', 'B', 'city error'],
]);

test('the manager cannot delete a publication of another city or without a city', function () {
    publicationFixtures($this);

    foreach ([$this->publicationB, $this->publicationRegional] as $publication) {
        $this->actingAs($this->manager)->delete(route('deleteResearch', ['public_id' => $publication->public_id]))->assertNotFound();
        expect(Publication::whereKey($publication->id)->exists())->toBeTrue();
    }
});

test('the admin keeps the city when editing, and publishes without a city', function () {
    publicationFixtures($this);

    $this->actingAs($this->admin)->post(route('editResearch'), [
        'public_id' => $this->publicationA->public_id,
        'title' => 'Editado pelo admin',
        'description' => 'Resumo',
        'city_id' => $this->cityA->public_id,
    ])->assertRedirect(route('AllResearchsPage'));
    expect($this->publicationA->fresh()->city_id)->toBe($this->cityA->id);

    $this->actingAs($this->admin)->post(route('ResearchPublishPost'), publishPayload(null, ['title' => 'Sem cidade']))
        ->assertRedirect(route('AllResearchsPage'));
    expect(Publication::where('title', 'Sem cidade')->exists())->toBeTrue()
        ->and(Publication::where('title', 'Sem cidade')->value('city_id'))->toBeNull();
});

// --- Researcher requests -----------------------------------------------------------------------

test('the manager approves and rejects a pending researcher request', function () {
    publicationFixtures($this);

    $this->actingAs($this->manager)->post(route('approveResearcher'), ['public_id' => $this->pending->public_id])->assertRedirect();
    expect($this->pending->fresh()->role)->toBe('researcher');

    $other = User::factory()->create(['role' => 'pending_researcher']);
    $this->actingAs($this->manager)->post(route('rejectResearcher'), ['public_id' => $other->public_id])->assertRedirect();
    expect($other->fresh()->role)->toBe('user');
});

test('the manager cannot change the role of anyone who is not a pending request', function (string $role, string $route) {
    $target = User::factory()->create([
        'role' => $role,
        'city_id' => $role === 'manager' ? $this->cityB->id : null,
    ]);

    $this->actingAs($this->manager)->post(route($route), ['public_id' => $target->public_id])->assertNotFound();

    expect($target->fresh()->role)->toBe($role);
})->with(['admin', 'manager', 'researcher', 'user'])->with(['approveResearcher', 'rejectResearcher']);

test('the admin still approves and rejects as before', function () {
    publicationFixtures($this);

    $this->actingAs($this->admin)->post(route('approveResearcher'), ['public_id' => $this->pending->public_id])->assertRedirect();
    expect($this->pending->fresh()->role)->toBe('researcher');

    $this->actingAs($this->admin)->post(route('rejectResearcher'), ['public_id' => $this->researcher->public_id])->assertRedirect();
    expect($this->researcher->fresh()->role)->toBe('user');
});
