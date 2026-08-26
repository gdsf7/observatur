<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Operator;
use App\Models\City;
use App\Http\Requests\Admin\Operator\CreateOperatorRequest;
use App\Http\Requests\Admin\Operator\UpdateOperatorRequest;
use App\Services\HashidsService;
use Inertia\Inertia;
use Illuminate\Http\Request;

class TourismProviderController extends Controller
{
    public function AllTourismProvidersPage()
    {
        $providers = Operator::with('city')->get()->map(function ($op) {
            return [
                'hashid' => $op->hashid,
                'name' => $op->name,
                'address' => $op->address,
                'type' => $op->type,
                'cnpj' => $op->cnpj,
                'show' => $op->show,
                'is_active' => $op->is_active,
                'city' => $op->city ? [
                    'hashid' => $op->city->hashid,
                    'name' => $op->city->name,
                ] : null,
            ];
        });

        return Inertia::render('Admin/AllTourismProvidersPage', ['providers' => $providers]);
    }

    public function CreateTourismProviderPage()
    {
        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/TourismProviderCreatePage', ['cities' => $cities]);
    }

    public function createTourismProvider(CreateOperatorRequest $request)
    {
        Operator::create([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'address' => $request->address,
            'type' => $request->type,
            'cnpj' => $request->cnpj,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
            'is_active' => true,
        ]);

        return redirect()->route('AllTourismProvidersPage');
    }

    public function EditTourismProviderPage($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $operator = Operator::findOrFail($id);

        $operatorData = [
            'hashid' => $operator->hashid,
            'city_id' => $operator->city ? $operator->city->hashid : null,
            'name' => $operator->name,
            'address' => $operator->address,
            'type' => $operator->type,
            'cnpj' => $operator->cnpj,
            'lat' => $operator->lat,
            'lng' => $operator->lng,
            'show' => $operator->show,
        ];

        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/TourismProviderEditPage', [
            'operator' => $operatorData,
            'cities' => $cities
        ]);
    }

    public function editTourismProvider(UpdateOperatorRequest $request)
    {
        $op = Operator::findOrFail($request->decoded_id);
        $op->update([
            'city_id' => $request->decoded_city_id,
            'name' => $request->name,
            'address' => $request->address,
            'type' => $request->type,
            'cnpj' => $request->cnpj,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
        ]);

        return redirect()->route('AllTourismProvidersPage')->with('message', 'Provedor atualizado com sucesso!');
    }

    public function deleteTourismProvider($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        Operator::findOrFail($id)->delete();
        return back()->with('message', 'Provedor excluído com sucesso!');
    }

    public function approveTourismProvider(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $operator = Operator::findOrFail($id);
        $operator->is_active = true;
        $operator->save();

        return back()->with('message', 'Provedor de turismo aprovado com sucesso!');
    }

    public function rejectTourismProvider(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $operator = Operator::findOrFail($id);
        $operator->is_active = false;
        $operator->save();

        return back()->with('message', 'Provedor de turismo rejeitado com sucesso!');
    }

    public function showTourismProvider(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $operator = Operator::findOrFail($id);
        $operator->show = true;
        $operator->save();

        return back()->with('message', 'Provedor agora está visível no mapa.');
    }

    public function hideTourismProvider(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $operator = Operator::findOrFail($id);
        $operator->show = false;
        $operator->save();

        return back()->with('message', 'Provedor ocultado do mapa.');
    }
}
