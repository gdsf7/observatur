<?php

use App\Models\City;
use App\Models\Operator;
use App\Models\Spot;
use App\Models\User;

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
