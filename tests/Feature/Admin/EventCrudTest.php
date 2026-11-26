<?php

use App\Models\City;
use App\Models\Event;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * The events of the panel: a city manager registers, edits and deletes only the events of their
 * city (another city's event does not exist for them, and a form that names another city fails on
 * `city_id`); the admin does the same for any city. An event registered in the panel shows on the
 * city page as the events showed before.
 */
function eventTestCity(string $name, string $ibge): City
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

function eventPayload(City $city, array $extra = []): array
{
    return array_merge([
        'city_id' => $city->public_id, 'name' => 'Festa do Colono', 'start_date' => '2026-12-05',
        'end_date' => '2026-12-07', 'local' => 'Parque de Eventos',
    ], $extra);
}

beforeEach(function () {
    $this->cityA = eventTestCity('Agudo', '4300109');
    $this->cityB = eventTestCity('Ivorá', '4310702');

    $this->admin = User::factory()->create(['role' => 'admin']);
    $this->manager = User::factory()->create(['role' => 'manager', 'city_id' => $this->cityA->id]);

    $this->eventA = Event::create([
        'city_id' => $this->cityA->id, 'name' => 'Festa de Agudo', 'start_date' => '2026-10-01',
        'end_date' => '2026-10-02', 'local' => 'Praça de Agudo',
    ]);
    $this->eventB = Event::create([
        'city_id' => $this->cityB->id, 'name' => 'Festa de Ivorá', 'start_date' => '2026-11-01',
        'end_date' => '2026-11-01', 'local' => 'Praça de Ivorá',
    ]);
});

// --- List ---------------------------------------------------------------------------------------

test('the admin lists every event, newest start first, by public id', function () {
    $events = $this->actingAs($this->admin)->get(route('AllEventsPage'))->assertOk()
        ->viewData('page')['props']['events'];

    expect(collect($events)->pluck('name')->all())->toBe(['Festa de Ivorá', 'Festa de Agudo'])
        ->and($events[1])->toBe([
            'public_id' => $this->eventA->public_id,
            'name' => 'Festa de Agudo',
            'start_date' => '2026-10-01',
            'end_date' => '2026-10-02',
            'local' => 'Praça de Agudo',
            'city' => ['public_id' => $this->cityA->public_id, 'name' => 'Agudo'],
        ]);
});

test('the manager lists only the events of their city', function () {
    $events = $this->actingAs($this->manager)->get(route('AllEventsPage'))->assertOk()
        ->viewData('page')['props']['events'];

    expect(collect($events)->pluck('name')->all())->toBe(['Festa de Agudo']);
});

// --- Create -------------------------------------------------------------------------------------

test('the create page offers the admin every city and the manager only theirs', function () {
    $adminCities = $this->actingAs($this->admin)->get(route('EventCreatePage'))->assertOk()
        ->viewData('page')['props']['cities'];
    $managerCities = $this->actingAs($this->manager)->get(route('EventCreatePage'))->assertOk()
        ->viewData('page')['props']['cities'];

    expect(collect($adminCities)->pluck('name')->sort()->values()->all())->toBe(['Agudo', 'Ivorá'])
        ->and($managerCities)->toBe([['public_id' => $this->cityA->public_id, 'name' => 'Agudo']]);
});

test('the manager registers an event in their city', function () {
    $this->actingAs($this->manager)->post(route('createEvent'), eventPayload($this->cityA))
        ->assertRedirect(route('AllEventsPage'))
        ->assertSessionHas('message', 'Evento cadastrado com sucesso!');

    $event = Event::where('name', 'Festa do Colono')->firstOrFail();
    expect($event->city_id)->toBe($this->cityA->id)
        ->and($event->start_date)->toBe('2026-12-05')
        ->and($event->end_date)->toBe('2026-12-07')
        ->and($event->local)->toBe('Parque de Eventos');
});

test('the manager cannot register an event in another city', function () {
    $this->actingAs($this->manager)->post(route('createEvent'), eventPayload($this->cityB))
        ->assertSessionHasErrors('city_id');

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeFalse();
});

test('the admin registers an event in any city', function () {
    $this->actingAs($this->admin)->post(route('createEvent'), eventPayload($this->cityB))
        ->assertRedirect(route('AllEventsPage'));

    expect(Event::where('name', 'Festa do Colono')->value('city_id'))->toBe($this->cityB->id);
});

test('the end of an event cannot come before its start', function () {
    $this->actingAs($this->manager)
        ->post(route('createEvent'), eventPayload($this->cityA, ['start_date' => '2026-12-07', 'end_date' => '2026-12-05']))
        ->assertSessionHasErrors('end_date');

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeFalse();
});

test('a one-day event starts and ends on the same date', function () {
    $this->actingAs($this->manager)
        ->post(route('createEvent'), eventPayload($this->cityA, ['end_date' => '2026-12-05']))
        ->assertRedirect(route('AllEventsPage'));

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeTrue();
});

test('a date outside the calendar format is refused', function () {
    $this->actingAs($this->manager)
        ->post(route('createEvent'), eventPayload($this->cityA, ['start_date' => '05/12/2026']))
        ->assertSessionHasErrors('start_date');

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeFalse();
});

test('a missing field fails on that field', function (string $field) {
    $this->actingAs($this->manager)
        ->post(route('createEvent'), eventPayload($this->cityA, [$field => '']))
        ->assertSessionHasErrors($field);

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeFalse();
})->with(['name', 'local', 'start_date', 'end_date']);

// --- Edit ---------------------------------------------------------------------------------------

test('the manager opens the edit page of an event of their city', function () {
    $event = $this->actingAs($this->manager)->get(route('EventEditPage', ['public_id' => $this->eventA->public_id]))
        ->assertOk()->viewData('page')['props']['event'];

    expect($event)->toBe([
        'public_id' => $this->eventA->public_id,
        'city_id' => $this->cityA->public_id,
        'name' => 'Festa de Agudo',
        'start_date' => '2026-10-01',
        'end_date' => '2026-10-02',
        'local' => 'Praça de Agudo',
    ]);
});

test('the edit page of another city event is a 404 for the manager', function () {
    $this->actingAs($this->manager)->get(route('EventEditPage', ['public_id' => $this->eventB->public_id]))
        ->assertNotFound();
});

test('the manager edits an event of their city', function () {
    $this->actingAs($this->manager)
        ->post(route('editEvent'), eventPayload($this->cityA, ['public_id' => $this->eventA->public_id, 'name' => 'Festa nova']))
        ->assertRedirect(route('AllEventsPage'))
        ->assertSessionHas('message', 'Evento atualizado com sucesso!');

    expect($this->eventA->fresh()->name)->toBe('Festa nova');
});

test('the manager cannot move an event to another city', function () {
    $this->actingAs($this->manager)
        ->post(route('editEvent'), eventPayload($this->cityB, ['public_id' => $this->eventA->public_id]))
        ->assertSessionHasErrors('city_id');

    expect($this->eventA->fresh()->city_id)->toBe($this->cityA->id)
        ->and($this->eventA->fresh()->name)->toBe('Festa de Agudo');
});

test('the manager cannot edit another city event, even naming their own city', function () {
    $this->actingAs($this->manager)
        ->post(route('editEvent'), eventPayload($this->cityA, ['public_id' => $this->eventB->public_id]))
        ->assertNotFound();

    expect($this->eventB->fresh()->city_id)->toBe($this->cityB->id)
        ->and($this->eventB->fresh()->name)->toBe('Festa de Ivorá');
});

test('an edit with the end before the start is refused', function () {
    $this->actingAs($this->manager)
        ->post(route('editEvent'), eventPayload($this->cityA, [
            'public_id' => $this->eventA->public_id, 'start_date' => '2026-12-07', 'end_date' => '2026-12-05',
        ]))
        ->assertSessionHasErrors('end_date');

    expect($this->eventA->fresh()->start_date)->toBe('2026-10-01');
});

test('the admin moves an event of any city', function () {
    $this->actingAs($this->admin)
        ->post(route('editEvent'), eventPayload($this->cityA, ['public_id' => $this->eventB->public_id]))
        ->assertRedirect(route('AllEventsPage'));

    expect($this->eventB->fresh()->city_id)->toBe($this->cityA->id);
});

// --- Delete -------------------------------------------------------------------------------------

test('the manager deletes an event of their city', function () {
    $this->actingAs($this->manager)->from(route('AllEventsPage'))
        ->delete(route('deleteEvent', ['public_id' => $this->eventA->public_id]))
        ->assertRedirect(route('AllEventsPage'))
        ->assertSessionHas('message', 'Evento excluído com sucesso!');

    expect(Event::whereKey($this->eventA->id)->exists())->toBeFalse();
});

test('the manager cannot delete another city event', function () {
    $this->actingAs($this->manager)->delete(route('deleteEvent', ['public_id' => $this->eventB->public_id]))
        ->assertNotFound();

    expect(Event::whereKey($this->eventB->id)->exists())->toBeTrue();
});

test('the admin deletes an event of any city', function () {
    $this->actingAs($this->admin)->delete(route('deleteEvent', ['public_id' => $this->eventB->public_id]))
        ->assertRedirect();

    expect(Event::whereKey($this->eventB->id)->exists())->toBeFalse();
});

// --- Who stays out ------------------------------------------------------------------------------

test('a manager without a city and a common user are refused', function (string $role, bool $withCity) {
    $user = User::factory()->create(['role' => $role, 'city_id' => $withCity ? $this->cityA->id : null]);

    $this->actingAs($user)->get(route('AllEventsPage'))->assertForbidden();
    $this->actingAs($user)->post(route('createEvent'), eventPayload($this->cityA))->assertForbidden();

    expect(Event::where('name', 'Festa do Colono')->exists())->toBeFalse();
})->with([
    'manager without a city' => ['manager', false],
    'common user' => ['user', true],
]);

test('a visitor is sent to the login', function () {
    $this->get(route('AllEventsPage'))->assertRedirect(route('login'));
});

// --- The city page ------------------------------------------------------------------------------

test('an event from the panel shows on the city page as before', function () {
    $this->actingAs($this->manager)->post(route('createEvent'), eventPayload($this->cityA));
    auth()->logout();

    $eventsA = $this->get(route('municipio', ['public_id' => $this->cityA->public_id]))->assertOk()
        ->viewData('page')['props']['city']['events'];
    $eventsB = $this->get(route('municipio', ['public_id' => $this->cityB->public_id]))->assertOk()
        ->viewData('page')['props']['city']['events'];

    $created = collect($eventsA)->firstWhere('name', 'Festa do Colono');
    expect($created)->not->toBeNull()
        ->and($created['public_id'])->toBe(Event::where('name', 'Festa do Colono')->value('public_id'))
        ->and($created['local'])->toBe('Parque de Eventos')
        ->and($created['start_date'])->toBe('2026-12-05')
        ->and($created['end_date'])->toBe('2026-12-07')
        ->and($created)->not->toHaveKeys(['id', 'city_id'])
        ->and(collect($eventsB)->pluck('name')->all())->not->toContain('Festa do Colono');
});

// --- The screens --------------------------------------------------------------------------------

test('each event route renders its own screen', function () {
    $this->actingAs($this->manager)->get(route('AllEventsPage'))
        ->assertInertia(fn (Assert $page) => $page->component('Admin/AllEventsPage'));
    $this->actingAs($this->manager)->get(route('EventCreatePage'))
        ->assertInertia(fn (Assert $page) => $page->component('Admin/EventCreatePage'));
    $this->actingAs($this->manager)->get(route('EventEditPage', ['public_id' => $this->eventA->public_id]))
        ->assertInertia(fn (Assert $page) => $page->component('Admin/EventEditPage'));
});

test('the event screens and their shared form use only the public id and only Lucide icons', function (string $file) {
    $source = file_get_contents(resource_path("js/{$file}"));

    expect($source)->not->toMatch('/\.id\b/')
        ->not->toMatch('/\bid:/')
        ->not->toMatch('/hashid/i')
        ->not->toContain('<svg');
})->with([
    'Pages/Admin/AllEventsPage.jsx',
    'Pages/Admin/EventCreatePage.jsx',
    'Pages/Admin/EventEditPage.jsx',
    'Components/Admin/EventForm.jsx',
]);
