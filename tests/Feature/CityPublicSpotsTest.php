<?php

use App\Models\City;
use App\Models\Spot;
use App\Services\HashidsService;

beforeEach(function () {
    $this->city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'population' => 16000,
        'region' => 'Quarta Colônia',
        'populational_growth' => -4.07,
        'populational_density' => 30.00,
        'area' => 534.62,
    ]);

    $this->spots = collect([
        Spot::create([
            'city_id' => $this->city->id,
            'name' => 'Cascata Visivel',
            'type' => 'Natureza',
            'address' => 'Estrada Geral, km 3',
            'lat' => '-29.6450',
            'lng' => '-53.2510',
            'show' => true,
        ]),
        Spot::create([
            'city_id' => $this->city->id,
            'name' => 'Mirante Oculto',
            'type' => 'Mirante',
            'address' => 'Linha Reservada, s/n',
            'lat' => '-29.7111',
            'lng' => '-53.3222',
            'show' => false,
        ]),
    ]);
});

it('never sends a raw numeric id in the spots of the public city page', function () {
    $response = $this->get(route('municipio', ['hashid' => $this->city->hashid]));

    $response->assertOk();
    $spots = $response->viewData('page')['props']['city']['spots'];

    expect($spots)->toHaveCount(2);
    foreach ($spots as $spot) {
        expect($spot)
            ->not->toHaveKey('id')
            ->not->toHaveKey('city_id')
            ->toHaveKey('hashid');
    }
});

it('answers 404 to a city hashid that does not decode or points to no city', function (Closure $hashid) {
    $this->get(route('municipio', ['hashid' => $hashid()]))->assertNotFound();
})->with([
    'not a hashid' => [fn (): string => '!!invalid!!'],
    'raw numeric id' => [fn (): string => (string) test()->city->id],
    'hashid of a missing city' => [fn (): string => HashidsService::encode(999999)],
]);

it('identifies each spot of the public city page by its hashid', function () {
    $response = $this->get(route('municipio', ['hashid' => $this->city->hashid]));

    $sent = collect($response->viewData('page')['props']['city']['spots'])->pluck('hashid')->sort()->values()->all();
    $expected = $this->spots->map(fn (Spot $spot): string => $spot->hashid)->sort()->values()->all();

    expect($sent)->toBe($expected);
});

it('keys the map markers of the city page by the spot hashid, never by its id', function () {
    $source = file_get_contents(resource_path('js/Pages/Main/CityPage.jsx'));

    // The spot markers are built from city.spots; without an id in the prop, a key read from it
    // would be "s-undefined" for every spot.
    preg_match('/city\.spots[^\n]*key:\s*`s-\$\{(\w+)\.(\w+)\}`/', $source, $markerKey);

    expect($markerKey)->not->toBeEmpty()
        ->and($markerKey[2])->toBe('hashid');
});
