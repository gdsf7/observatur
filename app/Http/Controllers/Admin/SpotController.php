<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Spot\CreateSpotRequest;
use App\Http\Requests\Admin\Spot\UpdateSpotRequest;
use App\Models\City;
use App\Models\Spot;
use Inertia\Inertia;

class SpotController extends Controller
{
    public function AllSpotsPage()
    {
        $spots = Spot::managedBy(auth()->user())->with('city')->get()->map(function ($spot) {
            return [
                'public_id' => $spot->public_id,
                'name' => $spot->name,
                'type' => $spot->type,
                'address' => $spot->address,
                'show' => $spot->show,
                'city' => $spot->city ? [
                    'public_id' => $spot->city->public_id,
                    'name' => $spot->city->name,
                ] : null,
            ];
        });

        return Inertia::render('Admin/AllSpotsPage', ['spots' => $spots]);
    }

    public function SpotCreatePage()
    {
        $cities = City::manageableBy(auth()->user())->get()->map(function ($city) {
            return [
                'public_id' => $city->public_id,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/SpotCreatePage', ['cities' => $cities]);
    }

    public function createSpot(CreateSpotRequest $request)
    {
        Spot::create([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'type' => $request->type,
            'address' => $request->address,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
            'external_link' => $request->external_link,
        ]);

        return redirect()->route('AllSpotsPage');
    }

    public function SpotEditPage(string $public_id)
    {
        $spot = Spot::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();

        $spotData = [
            'public_id' => $spot->public_id,
            'city_id' => $spot->city ? $spot->city->public_id : null,
            'name' => $spot->name,
            'type' => $spot->type,
            'address' => $spot->address,
            'lat' => $spot->lat,
            'lng' => $spot->lng,
            'show' => $spot->show,
            'external_link' => $spot->external_link,
        ];

        $cities = City::manageableBy(auth()->user())->get()->map(function ($city) {
            return [
                'public_id' => $city->public_id,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/SpotEditPage', [
            'spot' => $spotData,
            'cities' => $cities,
        ]);
    }

    public function editSpot(UpdateSpotRequest $request)
    {
        $spot = Spot::managedBy(auth()->user())->findOrFail($request->decoded_id);
        $spot->update([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'type' => $request->type,
            'address' => $request->address,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
            'external_link' => $request->external_link,
        ]);

        return redirect()->route('AllSpotsPage')->with('message', 'Ponto turístico atualizado com sucesso!');
    }

    public function deleteSpot(string $public_id)
    {
        Spot::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail()->delete();

        return back()->with('message', 'Ponto turístico excluído com sucesso!');
    }
}
