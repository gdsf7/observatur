<?php

use App\Models\City;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;
use Illuminate\Support\Str;

/**
 * The admin finds every record by its `public_id`: in the route, in the form body (`public_id`) and
 * in the city field (`city_id` carries the city's `public_id`). A value that is not a UUID, a raw
 * numeric id or an unknown UUID finds nothing.
 */
beforeEach(function () {
    $this->admin = User::factory()->create(['role' => 'admin']);

    $this->city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
    $this->otherCity = City::create([
        'name' => 'Ivorá',
        'codigo_ibge' => '4310702',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);

    $this->spot = Spot::create([
        'city_id' => $this->city->id,
        'name' => 'Cascata',
        'type' => 'Natureza',
        'address' => 'Estrada Geral, km 3',
        'lat' => '-29.6',
        'lng' => '-53.2',
        'show' => true,
    ]);
    $this->operator = Operator::create([
        'city_id' => $this->city->id,
        'name' => 'Pousada',
        'address' => 'Rua A, 1',
        'type' => 'Hospedagem',
        'show' => true,
        'is_active' => true,
    ]);
    $this->publication = Publication::create([
        'title' => 'Boletim',
        'description' => 'Resumo',
        'type' => 'Boletim',
    ]);
    $this->publication->forceFill(['city_id' => $this->city->id])->save();
});

dataset('identificador inválido', [
    'não é uuid' => [fn (int $id): string => '!!invalid!!'],
    'id numérico' => [fn (int $id): string => (string) $id],
    'uuid inexistente' => [fn (int $id): string => (string) Str::uuid7()],
]);

function spotForm(array $overrides = []): array
{
    return array_merge([
        'name' => 'Cascata Nova',
        'type' => 'Natureza',
        'address' => 'Estrada Geral, km 4',
        'lat' => '-29.7',
        'lng' => '-53.3',
        'show' => true,
    ], $overrides);
}

function operatorForm(array $overrides = []): array
{
    return array_merge([
        'name' => 'Pousada Nova',
        'address' => 'Rua B, 2',
        'type' => 'Hospedagem',
        'show' => true,
    ], $overrides);
}

it('opens each edit page by the public id, with the city as its public id', function (string $route, string $record, string $prop) {
    $model = $this->{$record};

    $response = $this->actingAs($this->admin)->get(route($route, ['public_id' => $model->public_id]));

    $response->assertOk();
    $data = $response->viewData('page')['props'][$prop];
    expect($data['public_id'])->toBe($model->public_id)
        ->and($data['city_id'])->toBe($this->city->public_id)
        ->and($data)->not->toHaveKey('hashid');
    expect(collect($response->viewData('page')['props']['cities'])->pluck('public_id')->sort()->values()->all())
        ->toBe(collect([$this->city->public_id, $this->otherCity->public_id])->sort()->values()->all());
})->with([
    'ponto' => ['SpotEditPage', 'spot', 'spot'],
    'prestador' => ['EditTourismProviderPage', 'operator', 'operator'],
    'publicação' => ['ResearchEditPage', 'publication', 'publication'],
]);

it('answers 404 to an edit page with an invalid public id', function (Closure $value, string $route, string $record) {
    $this->actingAs($this->admin)
        ->get(route($route, ['public_id' => $value($this->{$record}->id)]))
        ->assertNotFound();
})->with('identificador inválido')->with([
    'ponto' => ['SpotEditPage', 'spot'],
    'prestador' => ['EditTourismProviderPage', 'operator'],
    'publicação' => ['ResearchEditPage', 'publication'],
]);

it('deletes a record by its public id', function (string $route, string $record) {
    $model = $this->{$record};

    $this->actingAs($this->admin)
        ->from('/admin/dashboard')
        ->delete(route($route, ['public_id' => $model->public_id]))
        ->assertRedirect('/admin/dashboard');

    expect($model::query()->whereKey($model->id)->exists())->toBeFalse();
})->with([
    'ponto' => ['deleteSpot', 'spot'],
    'prestador' => ['deleteTourismProvider', 'operator'],
    'publicação' => ['deleteResearch', 'publication'],
]);

it('answers 404 to a delete with an invalid public id and deletes nothing', function (Closure $value, string $route, string $record) {
    $model = $this->{$record};

    $this->actingAs($this->admin)
        ->delete(route($route, ['public_id' => $value($model->id)]))
        ->assertNotFound();

    expect($model::query()->whereKey($model->id)->exists())->toBeTrue();
})->with('identificador inválido')->with([
    'ponto' => ['deleteSpot', 'spot'],
    'prestador' => ['deleteTourismProvider', 'operator'],
    'publicação' => ['deleteResearch', 'publication'],
]);

it('creates a spot and an operator in the city named by its public id', function () {
    $this->actingAs($this->admin)
        ->post(route('createSpot'), spotForm(['city_id' => $this->otherCity->public_id]))
        ->assertRedirect(route('AllSpotsPage'));
    $this->actingAs($this->admin)
        ->post(route('createTourismProvider'), operatorForm(['city_id' => $this->otherCity->public_id]))
        ->assertRedirect(route('AllTourismProvidersPage'));

    expect(Spot::where('name', 'Cascata Nova')->sole()->city_id)->toBe($this->otherCity->id)
        ->and(Operator::where('name', 'Pousada Nova')->sole()->city_id)->toBe($this->otherCity->id);
});

it('refuses to create a spot or an operator with an invalid city', function (Closure $value) {
    $cityValue = $value($this->otherCity->id);

    $this->actingAs($this->admin)
        ->post(route('createSpot'), spotForm(['city_id' => $cityValue]))
        ->assertSessionHasErrors('decoded_city_id');
    $this->actingAs($this->admin)
        ->post(route('createTourismProvider'), operatorForm(['city_id' => $cityValue]))
        ->assertSessionHasErrors('decoded_city_id');

    expect(Spot::where('name', 'Cascata Nova')->exists())->toBeFalse()
        ->and(Operator::where('name', 'Pousada Nova')->exists())->toBeFalse();
})->with('identificador inválido');

it('edits a spot, an operator and a publication found by their public id', function () {
    $this->actingAs($this->admin)
        ->post(route('editSpot'), spotForm(['public_id' => $this->spot->public_id, 'city_id' => $this->otherCity->public_id]))
        ->assertRedirect(route('AllSpotsPage'));
    $this->actingAs($this->admin)
        ->post(route('editTourismProvider'), operatorForm(['public_id' => $this->operator->public_id, 'city_id' => $this->otherCity->public_id]))
        ->assertRedirect(route('AllTourismProvidersPage'));
    $this->actingAs($this->admin)
        ->post(route('editResearch'), ['public_id' => $this->publication->public_id, 'title' => 'Boletim Novo', 'description' => 'Resumo novo'])
        ->assertRedirect(route('AllResearchsPage'));

    expect($this->spot->fresh())->name->toBe('Cascata Nova')->city_id->toBe($this->otherCity->id)
        ->and($this->operator->fresh())->name->toBe('Pousada Nova')->city_id->toBe($this->otherCity->id)
        ->and($this->publication->fresh())->title->toBe('Boletim Novo')->description->toBe('Resumo novo');
});

it('refuses to edit a record with an invalid public id and changes nothing', function (Closure $value) {
    $this->actingAs($this->admin)
        ->post(route('editSpot'), spotForm(['public_id' => $value($this->spot->id), 'city_id' => $this->city->public_id]))
        ->assertSessionHasErrors('decoded_id');
    $this->actingAs($this->admin)
        ->post(route('editTourismProvider'), operatorForm(['public_id' => $value($this->operator->id), 'city_id' => $this->city->public_id]))
        ->assertSessionHasErrors('decoded_id');
    $this->actingAs($this->admin)
        ->post(route('editResearch'), ['public_id' => $value($this->publication->id), 'title' => 'Boletim Novo', 'description' => 'Resumo novo'])
        ->assertSessionHasErrors('decoded_id');

    expect($this->spot->fresh()->name)->toBe('Cascata')
        ->and($this->operator->fresh()->name)->toBe('Pousada')
        ->and($this->publication->fresh()->title)->toBe('Boletim');
})->with('identificador inválido');

it('switches the flags of a researcher and an operator found by their public id', function () {
    $researcher = User::factory()->create(['role' => 'pending_researcher']);

    $this->actingAs($this->admin)->post(route('approveResearcher'), ['public_id' => $researcher->public_id])->assertRedirect();
    expect($researcher->fresh()->role)->toBe('researcher');
    $this->actingAs($this->admin)->post(route('rejectResearcher'), ['public_id' => $researcher->public_id])->assertRedirect();
    expect($researcher->fresh()->role)->toBe('user');

    $this->actingAs($this->admin)->post(route('rejectTourismProvider'), ['public_id' => $this->operator->public_id])->assertRedirect();
    expect($this->operator->fresh()->is_active)->toBeFalsy();
    $this->actingAs($this->admin)->post(route('approveTourismProvider'), ['public_id' => $this->operator->public_id])->assertRedirect();
    expect($this->operator->fresh()->is_active)->toBeTruthy();
    $this->actingAs($this->admin)->post(route('hideTourismProvider'), ['public_id' => $this->operator->public_id])->assertRedirect();
    expect($this->operator->fresh()->show)->toBeFalsy();
    $this->actingAs($this->admin)->post(route('showTourismProvider'), ['public_id' => $this->operator->public_id])->assertRedirect();
    expect($this->operator->fresh()->show)->toBeTruthy();
});

it('answers 404 to a flag switch with an invalid public id', function (Closure $value, string $route, string $record) {
    $model = $record === 'researcher' ? User::factory()->create(['role' => 'pending_researcher']) : $this->operator;

    $this->actingAs($this->admin)
        ->post(route($route), ['public_id' => $value($model->id)])
        ->assertNotFound();
})->with('identificador inválido')->with([
    'aprovar pesquisador' => ['approveResearcher', 'researcher'],
    'rejeitar pesquisador' => ['rejectResearcher', 'researcher'],
    'aprovar prestador' => ['approveTourismProvider', 'operator'],
    'rejeitar prestador' => ['rejectTourismProvider', 'operator'],
    'mostrar prestador' => ['showTourismProvider', 'operator'],
    'ocultar prestador' => ['hideTourismProvider', 'operator'],
]);

it('keeps the edit pages closed to a user who is not an admin', function (string $route, string $record) {
    $user = User::factory()->create(['role' => 'user']);

    $this->actingAs($user)
        ->get(route($route, ['public_id' => $this->{$record}->public_id]))
        ->assertForbidden();
})->with([
    'ponto' => ['SpotEditPage', 'spot'],
    'prestador' => ['EditTourismProviderPage', 'operator'],
    'publicação' => ['ResearchEditPage', 'publication'],
]);

it('lists spots, operators and publications by their public id, with the city by its public id', function () {
    $spots = $this->actingAs($this->admin)->get(route('AllSpotsPage'))->viewData('page')['props']['spots'];
    $providers = $this->actingAs($this->admin)->get(route('AllTourismProvidersPage'))->viewData('page')['props']['providers'];
    $publications = $this->actingAs($this->admin)->get(route('AllResearchsPage'))->viewData('page')['props']['publications'];

    expect($spots[0]['public_id'])->toBe($this->spot->public_id)
        ->and($spots[0]['city']['public_id'])->toBe($this->city->public_id)
        ->and($providers[0]['public_id'])->toBe($this->operator->public_id)
        ->and($providers[0]['city']['public_id'])->toBe($this->city->public_id)
        ->and($publications[0]['public_id'])->toBe($this->publication->public_id)
        ->and($publications[0]['city']['public_id'])->toBe($this->city->public_id);
});
