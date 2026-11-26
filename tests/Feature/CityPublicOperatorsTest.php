<?php

use App\Models\City;
use App\Models\Operator;
use Illuminate\Support\Str;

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

    // Digits only, so the check on the raw HTML is not fooled by JSON escaping of "/" and ".".
    Operator::create([
        'city_id' => $this->city->id,
        'name' => 'Pousada Visivel',
        'address' => 'Rua Publica, 100',
        'type' => 'Hospedagem',
        'cnpj' => '12345678000190',
        'lat' => '-29.6450',
        'lng' => '-53.2510',
        'show' => true,
        'is_active' => true,
    ]);

    Operator::create([
        'city_id' => $this->city->id,
        'name' => 'Guia Autonomo',
        'address' => 'Rua Reservada, 200',
        'type' => 'Guia de Turismo',
        'cnpj' => '98765432100',
        'lat' => '-29.7111',
        'lng' => '-53.3222',
        'show' => false,
        'is_active' => true,
    ]);
});

dataset('public city pages', [
    'city page' => ['municipio'],
    'operators page' => ['municipio.operators'],
]);

function publicOperators($response): array
{
    $operators = $response->viewData('page')['props']['city']['operators'];

    return collect($operators)->keyBy('name')->all();
}

it('never sends the operator CNPJ or raw id to a public page', function (string $route) {
    $response = $this->get(route($route, ['public_id' => $this->city->public_id]));

    $response->assertOk();
    foreach (publicOperators($response) as $name => $operator) {
        expect($operator)->not->toHaveKey('cnpj')->not->toHaveKey('id')
            ->and($operator['public_id'])->toBe(Operator::where('name', $name)->sole()->public_id);
    }
    expect($response->getContent())
        ->not->toContain('12345678000190')
        ->not->toContain('98765432100');
})->with('public city pages');

it('sends address and coordinates only for operators whose address is public', function (string $route) {
    $response = $this->get(route($route, ['public_id' => $this->city->public_id]));

    $response->assertOk();
    $operators = publicOperators($response);

    expect($operators['Pousada Visivel'])
        ->address->toBe('Rua Publica, 100')
        ->lat->toBe('-29.6450')
        ->lng->toBe('-53.2510')
        ->show->toBeTrue();

    expect($operators['Guia Autonomo'])
        ->address->toBeNull()
        ->lat->toBeNull()
        ->lng->toBeNull()
        ->show->toBeFalse();

    expect($response->getContent())
        ->not->toContain('Rua Reservada')
        ->not->toContain('-29.7111');
})->with('public city pages');

it('keeps inactive operators off the public pages', function (string $route) {
    Operator::create([
        'city_id' => $this->city->id,
        'name' => 'Agencia Pendente',
        'address' => 'Rua Pendente, 300',
        'type' => 'Agencia',
        'show' => true,
        'is_active' => false,
    ]);

    $response = $this->get(route($route, ['public_id' => $this->city->public_id]));

    $response->assertOk();
    expect(publicOperators($response))->not->toHaveKey('Agencia Pendente');
})->with('public city pages');

it('answers 404 to an operators page whose public id is not a uuid or points to no city', function (Closure $publicId) {
    $this->get(route('municipio.operators', ['public_id' => $publicId()]))->assertNotFound();
})->with([
    'not a uuid' => [fn (): string => '!!invalid!!'],
    'raw numeric id' => [fn (): string => (string) test()->city->id],
    'uuid of a missing city' => [fn (): string => (string) Str::uuid7()],
]);
