<?php

use App\Models\City;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;

/**
 * The dashboard of a city manager counts only their city and leaves out the cards that have no city
 * (users, synced records); the admin's dashboard counts everything, as before.
 */
function dashboardTestCity(string $name, string $ibge): City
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

beforeEach(function () {
    $this->cityA = dashboardTestCity('Agudo', '4300109');
    $this->cityB = dashboardTestCity('Ivorá', '4310702');

    $spots = [$this->cityA, $this->cityA, $this->cityB];
    foreach ($spots as $i => $city) {
        Spot::create([
            'city_id' => $city->id, 'name' => 'Ponto '.$i, 'type' => 'Natureza',
            'address' => 'Rua 1', 'lat' => '-29.6', 'lng' => '-53.2', 'show' => true,
        ]);
    }
    foreach ([$this->cityA, $this->cityB] as $i => $city) {
        Operator::create([
            'city_id' => $city->id, 'name' => 'Prestador '.$i, 'address' => 'Rua 2',
            'type' => 'Agência', 'show' => true, 'is_active' => true,
        ]);
        Publication::create([
            'title' => 'Boletim '.$i, 'description' => 'Resumo', 'type' => 'Boletim',
            'file_path' => 'publications/b.pdf', 'city_id' => $city->id,
        ]);
    }
});

test('the manager dashboard counts only their city', function () {
    $manager = User::factory()->create(['role' => 'manager', 'city_id' => $this->cityA->id]);

    $stats = $this->actingAs($manager)->get(route('AdminDashboardPage'))->assertOk()
        ->viewData('page')['props']['stats'];

    expect($stats)->toBe([
        'users' => null,
        'publications' => 1,
        'operators' => 1,
        'spots' => 2,
        'synced_records' => null,
    ]);
});

test('the admin dashboard counts everything', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $stats = $this->actingAs($admin)->get(route('AdminDashboardPage'))->assertOk()
        ->viewData('page')['props']['stats'];

    expect($stats['publications'])->toBe(2)
        ->and($stats['spots'])->toBe(3)
        ->and($stats['operators'])->toBe(2)
        ->and($stats['users'])->toBe(1)
        ->and($stats['synced_records'])->toBe(0);
});
