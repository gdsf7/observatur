<?php

use App\Models\City;
use App\Models\Event;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;

/**
 * The city cut of the admin panel: the admin crosses it, a city manager stays inside their city,
 * and every other user (including a manager whose city is gone) finds nothing.
 */
function scopeTestCity(string $name, string $ibge): City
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
    $this->cityA = scopeTestCity('Agudo', '4300109');
    $this->cityB = scopeTestCity('Ivorá', '4310702');

    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->managerA = User::factory()->create(['role' => 'manager', 'city_id' => $this->cityA->id]);
    $this->managerWithoutCity = User::factory()->create(['role' => 'manager', 'city_id' => null]);
    $this->user = User::factory()->create(['role' => 'user']);

    foreach ([$this->cityA, $this->cityB] as $city) {
        Spot::create([
            'city_id' => $city->id, 'name' => 'Ponto '.$city->name, 'type' => 'Natureza',
            'address' => 'Rua 1', 'lat' => '-29.6', 'lng' => '-53.2', 'show' => true,
        ]);
        Operator::create([
            'city_id' => $city->id, 'name' => 'Prestador '.$city->name, 'address' => 'Rua 2',
            'type' => 'Agência', 'show' => true, 'is_active' => true,
        ]);
        Publication::create([
            'title' => 'Boletim '.$city->name, 'description' => 'Resumo', 'type' => 'Boletim',
            'file_path' => 'publications/b.pdf', 'city_id' => $city->id,
        ]);
        Event::create([
            'city_id' => $city->id, 'name' => 'Festa '.$city->name, 'start_date' => '2026-12-05',
            'end_date' => '2026-12-07', 'local' => 'Praça',
        ]);
    }
    Publication::create([
        'title' => 'Boletim regional', 'description' => 'Resumo', 'type' => 'Boletim',
        'file_path' => 'publications/r.pdf',
    ]);
});

test('the admin crosses the city cut', function () {
    expect(Spot::managedBy($this->admin)->count())->toBe(2)
        ->and(Operator::managedBy($this->admin)->count())->toBe(2)
        ->and(Publication::managedBy($this->admin)->count())->toBe(3)
        ->and(Event::managedBy($this->admin)->count())->toBe(2)
        ->and(City::manageableBy($this->admin)->count())->toBe(2)
        ->and($this->admin->canManageCity($this->cityA->id))->toBeTrue()
        ->and($this->admin->canManageCity($this->cityB->id))->toBeTrue()
        ->and($this->admin->canManageCity(null))->toBeTrue()
        ->and($this->admin->isManager())->toBeFalse();
});

test('a city manager stays inside their city', function () {
    expect(Spot::managedBy($this->managerA)->pluck('name')->all())->toBe(['Ponto Agudo'])
        ->and(Operator::managedBy($this->managerA)->pluck('name')->all())->toBe(['Prestador Agudo'])
        ->and(Publication::managedBy($this->managerA)->pluck('title')->all())->toBe(['Boletim Agudo'])
        ->and(Event::managedBy($this->managerA)->pluck('name')->all())->toBe(['Festa Agudo'])
        ->and(City::manageableBy($this->managerA)->pluck('name')->all())->toBe(['Agudo'])
        ->and($this->managerA->canManageCity($this->cityA->id))->toBeTrue()
        ->and($this->managerA->canManageCity($this->cityB->id))->toBeFalse()
        ->and($this->managerA->canManageCity(null))->toBeFalse()
        ->and($this->managerA->isManager())->toBeTrue();
});

test('a manager without a city and a common user find nothing', function (string $who) {
    $user = $this->{$who};

    expect(Spot::managedBy($user)->count())->toBe(0)
        ->and(Operator::managedBy($user)->count())->toBe(0)
        ->and(Publication::managedBy($user)->count())->toBe(0)
        ->and(Event::managedBy($user)->count())->toBe(0)
        ->and(City::manageableBy($user)->count())->toBe(0)
        ->and($user->canManageCity($this->cityA->id))->toBeFalse()
        ->and($user->canManageCity($this->cityB->id))->toBeFalse()
        ->and($user->canManageCity(null))->toBeFalse()
        ->and($user->isManager())->toBeFalse();
})->with(['managerWithoutCity', 'user']);

test('a publication keeps the city it is created with', function () {
    $publication = Publication::create([
        'title' => 'Com cidade', 'description' => 'Resumo', 'type' => 'Boletim',
        'file_path' => 'publications/c.pdf', 'city_id' => $this->cityA->id,
    ]);

    expect($publication->fresh()->city_id)->toBe($this->cityA->id);
});
