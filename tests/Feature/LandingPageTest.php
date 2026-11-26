<?php

use App\Models\City;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;

function makeLandingCity(string $name, bool $isQuartaColonia): City
{
    return City::create([
        'name' => $name,
        'codigo_ibge' => (string) random_int(4300000, 4399999),
        'is_quarta_colonia' => $isQuartaColonia,
        'population' => 10000,
        'region' => $isQuartaColonia ? 'Quarta Colônia' : 'Central',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
}

function makeLandingSpot(City $city, bool $show = true): Spot
{
    return Spot::create([
        'city_id' => $city->id,
        'name' => 'Ponto turístico',
        'type' => 'Natural',
        'address' => 'Rua A, 1',
        'lat' => '-29.6',
        'lng' => '-53.2',
        'show' => $show,
    ]);
}

function makeLandingOperator(City $city, bool $isActive = true, bool $show = true): Operator
{
    return Operator::create([
        'city_id' => $city->id,
        'name' => 'Prestador',
        'address' => 'Rua B, 2',
        'type' => 'Hospedagem',
        'is_active' => $isActive,
        'show' => $show,
    ]);
}

it('shows the counts the database knows, scoped to the Quarta Colônia', function () {
    $agudo = makeLandingCity('Agudo', true);
    makeLandingCity('Ivorá', true);
    $santaMaria = makeLandingCity('Santa Maria', false);

    makeLandingSpot($agudo);
    makeLandingSpot($agudo, show: false);
    makeLandingSpot($santaMaria);

    makeLandingOperator($agudo);
    makeLandingOperator($agudo, show: false);
    makeLandingOperator($agudo, isActive: false);
    makeLandingOperator($santaMaria);

    Publication::create(['title' => 'Boletim 1', 'description' => 'Resumo']);
    Publication::create(['title' => 'Boletim 2', 'description' => 'Resumo']);

    $response = $this->get(route('LandingPage'));

    $response->assertOk();
    $page = $response->viewData('page');
    expect($page['component'])->toBe('Main/LandingPage');
    expect($page['props']['stats'])->toBe([
        'cities' => 2,
        'spots' => 2,
        'operators' => 2,
        'publications' => 2,
    ]);
});

it('shows zero counts on an empty database without breaking', function () {
    $response = $this->get(route('LandingPage'));

    $response->assertOk();
    expect($response->viewData('page')['props']['stats'])->toBe([
        'cities' => 0,
        'spots' => 0,
        'operators' => 0,
        'publications' => 0,
    ]);
});

it('ships no hardcoded indicator values on the home page', function () {
    $component = file_get_contents(resource_path('js/Pages/Main/LandingPage.jsx'));

    expect($component)
        ->not->toContain('2.5M+')
        ->not->toContain('+18%')
        ->not->toContain('150+')
        ->not->toContain('500+');
});

it('identifies the cities and researchers of the home by their public id', function () {
    $agudo = makeLandingCity('Agudo', true);
    $researcher = User::create([
        'first_name' => 'Pesquisadora',
        'last_name' => 'Silva',
        'email' => 'pesquisadora@example.com',
        'password' => 'secret-password',
        'role' => 'researcher',
        'show_on_homepage' => true,
    ]);

    $props = $this->get(route('LandingPage'))->viewData('page')['props'];

    expect(collect($props['cities'])->pluck('public_id')->all())->toBe([$agudo->public_id])
        ->and($props['researchers'][0]['public_id'])->toBe($researcher->public_id);
});

it('lists on the home the Quarta Colonia cities and Santa Maria, and no other city', function () {
    $agudo = makeLandingCity('Agudo', true);
    $santaMaria = City::create([
        'name' => 'Santa Maria',
        'codigo_ibge' => '4316907',
        'is_quarta_colonia' => false,
        'population' => 271735,
        'region' => 'Central',
        'populational_growth' => 4.11,
        'populational_density' => 152.64,
        'area' => 1780.19,
    ]);
    makeLandingCity('Cachoeira do Sul', false)->update(['codigo_ibge' => '4302808']);

    $props = $this->get(route('LandingPage'))->viewData('page')['props'];

    expect(collect($props['cities'])->pluck('public_id')->sort()->values()->all())
        ->toBe(collect([$agudo->public_id, $santaMaria->public_id])->sort()->values()->all());
});
