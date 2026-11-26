<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Operator\CreateOperatorRequest;
use App\Http\Requests\Admin\Operator\UpdateOperatorRequest;
use App\Models\City;
use App\Models\Operator;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TourismProviderController extends Controller
{
    public function AllTourismProvidersPage()
    {
        $providers = Operator::managedBy(auth()->user())->with('city')->get()->map(function ($op) {
            return [
                'public_id' => $op->public_id,
                'name' => $op->name,
                'address' => $op->address,
                'type' => $op->type,
                'cnpj' => $op->cnpj,
                'show' => $op->show,
                'is_active' => $op->is_active,
                'city' => $op->city ? [
                    'public_id' => $op->city->public_id,
                    'name' => $op->city->name,
                ] : null,
            ];
        });

        return Inertia::render('Admin/AllTourismProvidersPage', ['providers' => $providers]);
    }

    public function CreateTourismProviderPage()
    {
        $cities = City::manageableBy(auth()->user())->get()->map(function ($city) {
            return [
                'public_id' => $city->public_id,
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

    public function EditTourismProviderPage(string $public_id)
    {
        $operator = Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();

        $operatorData = [
            'public_id' => $operator->public_id,
            'city_id' => $operator->city ? $operator->city->public_id : null,
            'name' => $operator->name,
            'address' => $operator->address,
            'type' => $operator->type,
            'cnpj' => $operator->cnpj,
            'lat' => $operator->lat,
            'lng' => $operator->lng,
            'show' => $operator->show,
        ];

        $cities = City::manageableBy(auth()->user())->get()->map(function ($city) {
            return [
                'public_id' => $city->public_id,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/TourismProviderEditPage', [
            'operator' => $operatorData,
            'cities' => $cities,
        ]);
    }

    public function editTourismProvider(UpdateOperatorRequest $request)
    {
        $op = Operator::managedBy(auth()->user())->findOrFail($request->decoded_id);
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

    public function deleteTourismProvider(string $public_id)
    {
        Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail()->delete();

        return back()->with('message', 'Provedor excluído com sucesso!');
    }

    public function approveTourismProvider(Request $request)
    {
        $public_id = $request->input('public_id');

        $operator = Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();
        $operator->is_active = true;
        $operator->save();

        return back()->with('message', 'Provedor de turismo aprovado com sucesso!');
    }

    public function rejectTourismProvider(Request $request)
    {
        $public_id = $request->input('public_id');

        $operator = Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();
        $operator->is_active = false;
        $operator->save();

        return back()->with('message', 'Provedor de turismo rejeitado com sucesso!');
    }

    public function showTourismProvider(Request $request)
    {
        $public_id = $request->input('public_id');

        $operator = Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();
        $operator->show = true;
        $operator->save();

        return back()->with('message', 'Provedor agora está visível no mapa.');
    }

    public function hideTourismProvider(Request $request)
    {
        $public_id = $request->input('public_id');

        $operator = Operator::managedBy(auth()->user())->wherePublicId($public_id)->firstOrFail();
        $operator->show = false;
        $operator->save();

        return back()->with('message', 'Provedor ocultado do mapa.');
    }
}
