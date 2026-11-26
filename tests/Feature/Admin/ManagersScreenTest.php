<?php

use App\Models\City;
use App\Models\User;

/**
 * The Managers screen belongs to the admin: they list the city managers and register a new one,
 * picking the city. A manager or a common user never reaches it.
 */
function managersTestCity(string $name, string $ibge): City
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
    $this->cityA = managersTestCity('Agudo', '4300109');
    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->manager = User::factory()->create([
        'role' => 'manager', 'city_id' => $this->cityA->id,
        'first_name' => 'Maria', 'last_name' => 'Gestora', 'email' => 'maria@example.com',
    ]);
});

function managerPayload(array $extra = []): array
{
    return array_merge([
        'first_name' => 'Carla',
        'last_name' => 'Nova',
        'email' => 'carla@example.com',
        'password' => 'password123',
    ], $extra);
}

test('the admin lists every manager with name, e-mail and city, and no numeric id', function () {
    User::factory()->create(['role' => 'manager', 'city_id' => null, 'first_name' => 'Sem', 'email' => 'sem@example.com']);

    $managers = $this->actingAs($this->admin)->get(route('AllManagersPage'))->assertOk()
        ->viewData('page')['props']['managers'];

    $maria = collect($managers)->firstWhere('email', 'maria@example.com');
    expect($managers)->toHaveCount(2)
        ->and($maria)->toBe([
            'public_id' => $this->manager->public_id,
            'first_name' => 'Maria',
            'last_name' => 'Gestora',
            'email' => 'maria@example.com',
            'city' => ['public_id' => $this->cityA->public_id, 'name' => 'Agudo'],
        ])
        ->and(collect($managers)->firstWhere('email', 'sem@example.com')['city'])->toBeNull();
});

test('the admin registers a manager for a city', function () {
    $cities = $this->actingAs($this->admin)->get(route('ManagerCreatePage'))->assertOk()
        ->viewData('page')['props']['cities'];
    expect($cities)->toBe([['public_id' => $this->cityA->public_id, 'name' => 'Agudo']]);

    $this->actingAs($this->admin)->post(route('createManager'), managerPayload(['city_id' => $this->cityA->public_id]))
        ->assertRedirect(route('AllManagersPage'));

    $created = User::where('email', 'carla@example.com')->first();
    expect($created->role)->toBe('manager')
        ->and($created->city_id)->toBe($this->cityA->id)
        ->and($created->isManager())->toBeTrue();

    $managers = $this->actingAs($this->admin)->get(route('AllManagersPage'))->viewData('page')['props']['managers'];
    expect(collect($managers)->firstWhere('email', 'carla@example.com'))->toBe([
        'public_id' => $created->public_id,
        'first_name' => 'Carla',
        'last_name' => 'Nova',
        'email' => 'carla@example.com',
        'city' => ['public_id' => $this->cityA->public_id, 'name' => 'Agudo'],
    ]);
});

test('the manager form refuses a bad field and creates nothing', function (array $override, string $field) {
    $payload = managerPayload(array_merge(['city_id' => $this->cityA->public_id], $override));

    $this->actingAs($this->admin)->post(route('createManager'), $payload)->assertSessionHasErrors($field);

    expect(User::where('role', 'manager')->count())->toBe(1);
})->with([
    'repeated e-mail' => [['email' => 'maria@example.com'], 'email'],
    'short password' => [['password' => 'curta'], 'password'],
    'empty city' => [['city_id' => ''], 'city_id'],
    'unknown city' => [['city_id' => '0193a3b0-0000-7000-8000-000000000000'], 'city_id'],
]);

test('a manager and a common user never reach the managers screen', function (string $who) {
    $user = $who === 'manager' ? $this->manager : User::factory()->create(['role' => 'user']);

    $this->actingAs($user)->get(route('AllManagersPage'))->assertForbidden();
    $this->actingAs($user)->get(route('ManagerCreatePage'))->assertForbidden();
    $this->actingAs($user)->post(route('createManager'), managerPayload(['city_id' => $this->cityA->public_id]))->assertForbidden();

    expect(User::where('email', 'carla@example.com')->exists())->toBeFalse();
})->with(['manager', 'user']);

// --- What the screens read to adapt to the role (step 7) ------------------------------------------

test('the manager dashboard tells the screens it is a manager and hides the cards with no city', function () {
    $props = $this->actingAs($this->manager)->get(route('AdminDashboardPage'))->assertOk()->viewData('page')['props'];

    expect($props['auth']['user']['role'])->toBe('manager')
        ->and($props['stats']['users'])->toBeNull()
        ->and($props['stats']['synced_records'])->toBeNull();
});

test('the sidebar keeps the external data screens and the managers screen for the admin', function () {
    $source = file_get_contents(resource_path('js/Components/Admin/Sidebar.jsx'));

    preg_match_all("/\\{ name: '([^']+)', superOnly: true/", $source, $superOnly);

    expect($superOnly[1])->toBe(['Dados IBGE', 'Dados CADASTUR', 'Dados CAGED', 'Gestores'])
        ->and($source)->toContain("props.auth?.user?.role === 'admin'")
        ->toContain('navItems.filter((item) => isAdmin || !item.superOnly)');
});

test('only the admin sees the link to register a researcher', function () {
    $source = file_get_contents(resource_path('js/Pages/Admin/AllResearchsPage.jsx'));

    expect($source)->toContain("usePage().props.auth?.user?.role === 'admin'")
        ->toMatch("/\\{isAdmin && \\(\\s*<div[^>]*>\\s*<Link\\s+href=\\{route\\('CreateResearcherPage'\\)\\}/");
});

test('the publication forms send and show the city', function (string $page, string $initial) {
    $source = file_get_contents(resource_path("js/Pages/Admin/{$page}.jsx"));

    expect($source)->toContain($initial)
        ->toContain('cities.map(city =>')
        ->toContain("setData('city_id', e.target.value)")
        ->toContain('error={errors.city_id}');
})->with([
    'publish' => ['ResearchPublishPage', "city_id: '',"],
    'edit' => ['ResearchEditPage', "city_id: publication.city_id || '',"],
]);
