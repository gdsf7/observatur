<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Spot;
use App\Models\City;
use App\Http\Requests\Admin\Spot\CreateSpotRequest;
use App\Http\Requests\Admin\Spot\UpdateSpotRequest;
use App\Services\HashidsService;
use Inertia\Inertia;

class SpotController extends Controller
{
    public function AllSpotsPage()
    {
        $spots = Spot::with('city')->get()->map(function ($spot) {
            return [
                'hashid' => $spot->hashid,
                'name' => $spot->name,
                'type' => $spot->type,
                'address' => $spot->address,
                'show' => $spot->show,
                'city' => $spot->city ? [
                    'hashid' => $spot->city->hashid,
                    'name' => $spot->city->name,
                ] : null,
            ];
        });

        return Inertia::render('Admin/AllSpotsPage', ['spots' => $spots]);
    }

    public function SpotCreatePage()
    {
        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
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

    public function SpotEditPage($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $spot = Spot::findOrFail($id);

        $spotData = [
            'hashid' => $spot->hashid,
            'city_id' => $spot->city ? $spot->city->hashid : null,
            'name' => $spot->name,
            'type' => $spot->type,
            'address' => $spot->address,
            'lat' => $spot->lat,
            'lng' => $spot->lng,
            'show' => $spot->show,
            'external_link' => $spot->external_link,
        ];

        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/SpotEditPage', [
            'spot' => $spotData,
            'cities' => $cities
        ]);
    }

    public function editSpot(UpdateSpotRequest $request)
    {
        $spot = Spot::findOrFail($request->decoded_id);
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

    public function deleteSpot($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        Spot::findOrFail($id)->delete();
        return back()->with('message', 'Ponto turístico excluído com sucesso!');
    }
}
