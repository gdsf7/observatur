<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Event\CreateEventRequest;
use App\Http\Requests\Admin\Event\UpdateEventRequest;
use App\Models\City;
use App\Models\Event;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The city events in the panel: the admin manages every city's events, a city manager only their
 * city's (the `managedBy` cut; an event of another city is a 404 for them).
 */
class EventController extends Controller
{
    public function AllEventsPage(): Response
    {
        $events = Event::managedBy(auth()->user())
            ->with('city')
            ->orderByDesc('start_date')
            ->get()
            ->map(function (Event $event): array {
                return [
                    'public_id' => $event->public_id,
                    'name' => $event->name,
                    'start_date' => $event->start_date,
                    'end_date' => $event->end_date,
                    'local' => $event->local,
                    'city' => $event->city ? [
                        'public_id' => $event->city->public_id,
                        'name' => $event->city->name,
                    ] : null,
                ];
            });

        return Inertia::render('Admin/AllEventsPage', ['events' => $events]);
    }

    public function EventCreatePage(): Response
    {
        return Inertia::render('Admin/EventCreatePage', ['cities' => $this->manageableCities()]);
    }

    public function createEvent(CreateEventRequest $request): RedirectResponse
    {
        Event::create([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'local' => $request->local,
        ]);

        return redirect()->route('AllEventsPage')->with('message', 'Evento cadastrado com sucesso!');
    }

    public function EventEditPage(string $public_id): Response
    {
        $event = Event::managedBy(auth()->user())->with('city')->wherePublicId($public_id)->firstOrFail();

        return Inertia::render('Admin/EventEditPage', [
            'event' => [
                'public_id' => $event->public_id,
                'city_id' => $event->city?->public_id,
                'name' => $event->name,
                'start_date' => $event->start_date,
                'end_date' => $event->end_date,
                'local' => $event->local,
            ],
            'cities' => $this->manageableCities(),
        ]);
    }

    public function editEvent(UpdateEventRequest $request): RedirectResponse
    {
        $event = Event::managedBy(auth()->user())->findOrFail($request->decoded_id);
        $event->update([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'local' => $request->local,
        ]);

        return redirect()->route('AllEventsPage')->with('message', 'Evento atualizado com sucesso!');
    }

    public function deleteEvent(string $public_id): RedirectResponse
    {
        Event::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail()->delete();

        return back()->with('message', 'Evento excluído com sucesso!');
    }

    /**
     * The cities the user may pick in the event form, by their public id.
     *
     * @return Collection<int, array{public_id: string, name: string}>
     */
    private function manageableCities(): Collection
    {
        return City::manageableBy(auth()->user())->get()->map(function (City $city): array {
            return [
                'public_id' => $city->public_id,
                'name' => $city->name,
            ];
        });
    }
}
