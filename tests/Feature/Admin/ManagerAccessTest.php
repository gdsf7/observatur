<?php

use App\Models\City;
use App\Models\User;

/**
 * Who enters the admin panel: the admin and a city manager with a city share the panel; only the
 * admin opens the external data screens, triggers the syncs and registers researchers.
 */
beforeEach(function () {
    $this->city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
});

function accessTestUser(string $who, City $city): ?User
{
    return match ($who) {
        'guest' => null,
        'user' => User::factory()->create(['role' => 'user']),
        'researcher' => User::factory()->create(['role' => 'researcher']),
        'manager without a city' => User::factory()->create(['role' => 'manager', 'city_id' => null]),
        'manager' => User::factory()->create(['role' => 'manager', 'city_id' => $city->id]),
        'admin' => User::factory()->create(['role' => 'admin']),
    };
}

$panelPages = ['AdminDashboardPage', 'AllSpotsPage', 'AllTourismProvidersPage', 'AllResearchsPage'];
$superPages = ['AdminDataIBGEPage', 'AdminDataCadasturPage', 'AdminDataCAGEDPage', 'CreateResearcherPage'];
$superPosts = ['feedCitiesFromIbge', 'sincronizarCadastur', 'createResearcher'];

dataset('outsiders', ['user', 'researcher', 'manager without a city']);

test('a guest is sent to the login on every panel and super route', function (string $route, string $method) {
    $response = $method === 'get' ? $this->get(route($route)) : $this->post(route($route));

    $response->assertRedirect(route('login'));
})->with(array_merge(
    array_map(fn ($r) => [$r, 'get'], array_merge($panelPages, $superPages)),
    array_map(fn ($r) => [$r, 'post'], $superPosts),
));

test('users who are neither admin nor manager get 403 everywhere in the panel', function (string $who) use ($panelPages, $superPages, $superPosts) {
    $user = accessTestUser($who, $this->city);

    foreach (array_merge($panelPages, $superPages) as $route) {
        $this->actingAs($user)->get(route($route))->assertForbidden();
    }
    foreach ($superPosts as $route) {
        $this->actingAs($user)->post(route($route))->assertForbidden();
    }
})->with('outsiders');

test('a city manager enters the shared panel and nothing only the super does', function () use ($panelPages, $superPages, $superPosts) {
    $manager = accessTestUser('manager', $this->city);

    foreach ($panelPages as $route) {
        $this->actingAs($manager)->get(route($route))->assertOk();
    }
    foreach ($superPages as $route) {
        $this->actingAs($manager)->get(route($route))->assertForbidden();
    }
    foreach ($superPosts as $route) {
        $this->actingAs($manager)->post(route($route))->assertForbidden();
    }
});

test('the admin enters the shared panel and the super screens', function () use ($panelPages, $superPages) {
    $admin = accessTestUser('admin', $this->city);

    foreach (array_merge($panelPages, $superPages) as $route) {
        $this->actingAs($admin)->get(route($route))->assertOk();
    }

    $this->actingAs($admin)->post(route('createResearcher'), [
        'first_name' => 'Ana',
        'last_name' => 'Souza',
        'email' => 'ana@example.com',
        'password' => 'password123',
    ])->assertRedirect(route('AllResearchsPage', ['tab' => 'researchers']));
});
