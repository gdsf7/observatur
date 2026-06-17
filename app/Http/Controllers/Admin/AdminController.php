<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Publication;
use App\Models\Operator;
use App\Models\City;

class AdminController extends Controller
{
    public function AdminDashboardPage()
    {
        return Inertia::render('Admin/DashboardPage');
    }

    public function AdminDataIbgePage()
    {
        return Inertia::render('Admin/IbgeDataPage');
    }

    public function AdminDataCadasturPage()
    {
        return Inertia::render('Admin/CadasturDataPage');
    }

    public function AdminDataCAGEDPage()
    {
        return Inertia::render('Admin/CagedDataPage');
    }

    public function AllResearchersPage()
    {
        return Inertia::render('Admin/AllResearchersPage');
    }

    public function approveResearcher(Request $request)
    {
        return back();
    }

    public function rejectResearcher(Request $request)
    {
        return back();
    }

    public function AllResearchsPage()
    {
        $publications = Publication::all();
        return Inertia::render('Admin/AllResearchsPage', ['publications' => $publications]);
    }

    public function ResearchPublishPage()
    {
        return Inertia::render('Admin/ResearchPublishPage');
    }

    public function ResearchPublishPost(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'file' => 'required|file|mimes:pdf,doc,docx|max:10240',
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('publications', 'public');
        }

        Publication::create([
            'title' => $request->title,
            'description' => $request->description,
            'file_path' => $filePath,
        ]);

        return redirect()->route('AllResearchsPage');
    }

    public function AllTourismProvidersPage()
    {
        $providers = Operator::with('city')->get();
        return Inertia::render('Admin/AllTourismProvidersPage', ['providers' => $providers]);
    }

    public function AllSpotsPage()
    {
        $spots = \App\Models\Spot::with('city')->get();
        return Inertia::render('Admin/AllSpotsPage', ['spots' => $spots]);
    }

    public function SpotCreatePage()
    {
        $cities = City::all();
        return Inertia::render('Admin/SpotCreatePage', ['cities' => $cities]);
    }

    public function createSpot(Request $request)
    {
        $request->validate([
            'city_id' => 'required|exists:cities,id',
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'lat' => 'required|string|max:50',
            'lng' => 'required|string|max:50',
            'show' => 'boolean',
        ]);

        \App\Models\Spot::create([
            'city_id' => $request->city_id,
            'name' => $request->name,
            'type' => $request->type,
            'address' => $request->address,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
        ]);

        return redirect()->route('AllSpotsPage');
    }

    public function CreateTourismProviderPage()
    {
        $cities = City::all();
        return Inertia::render('Admin/TourismProviderCreatePage', ['cities' => $cities]);
    }

    public function createTourismProvider(Request $request)
    {
        $request->validate([
            'city_id' => 'required|exists:cities,id',
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'cnpj' => 'nullable|string|max:20',
            'lat' => 'nullable|string|max:50',
            'lng' => 'nullable|string|max:50',
            'show' => 'boolean',
        ]);

        Operator::create([
            'city_id' => $request->city_id,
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

    public function approveTourismProvider(Request $request)
    {
        return back();
    }

    public function rejectTourismProvider(Request $request)
    {
        return back();
    }

    public function EditTourismProviderPage($id)
    {
        $operator = Operator::findOrFail($id);
        $cities = City::all();
        return Inertia::render('Admin/TourismProviderEditPage', [
            'operator' => $operator,
            'cities' => $cities
        ]);
    }

    public function editTourismProvider(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:operators,id',
            'city_id' => 'required|exists:cities,id',
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'cnpj' => 'nullable|string|max:20',
            'lat' => 'nullable|string|max:50',
            'lng' => 'nullable|string|max:50',
            'show' => 'boolean',
        ]);

        $op = Operator::findOrFail($request->id);
        $op->update([
            'city_id' => $request->city_id,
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

    public function deleteTourismProvider($id)
    {
        Operator::findOrFail($id)->delete();
        return back()->with('message', 'Provedor excluído com sucesso!');
    }

    public function SpotEditPage($id)
    {
        $spot = \App\Models\Spot::findOrFail($id);
        $cities = City::all();
        return Inertia::render('Admin/SpotEditPage', [
            'spot' => $spot,
            'cities' => $cities
        ]);
    }

    public function editSpot(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:spots,id',
            'city_id' => 'required|exists:cities,id',
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'lat' => 'required|string|max:50',
            'lng' => 'required|string|max:50',
            'show' => 'boolean',
        ]);

        $spot = \App\Models\Spot::findOrFail($request->id);
        $spot->update([
            'city_id' => $request->city_id,
            'name' => $request->name,
            'type' => $request->type,
            'address' => $request->address,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'show' => $request->has('show') ? $request->show : true,
        ]);

        return redirect()->route('AllSpotsPage')->with('message', 'Ponto turístico atualizado com sucesso!');
    }

    public function deleteSpot($id)
    {
        \App\Models\Spot::findOrFail($id)->delete();
        return back()->with('message', 'Ponto turístico excluído com sucesso!');
    }

    public function ResearchEditPage($id)
    {
        $publication = \App\Models\Publication::findOrFail($id);
        return Inertia::render('Admin/ResearchEditPage', [
            'publication' => $publication
        ]);
    }

    public function editResearch(Request $request)
    {
        $request->validate([
            'id' => 'required|exists:publications,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:10240',
        ]);

        $publication = \App\Models\Publication::findOrFail($request->id);
        
        $data = [
            'title' => $request->title,
            'description' => $request->description,
        ];

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('publications', 'public');
            $data['file_path'] = $path;
        }

        $publication->update($data);

        return redirect()->route('AllResearchsPage')->with('message', 'Pesquisa atualizada com sucesso!');
    }

    public function deleteResearch($id)
    {
        \App\Models\Publication::findOrFail($id)->delete();
        return back()->with('message', 'Pesquisa excluída com sucesso!');
    }

    public function feedCitiesFromIbge()
    {
        $ibges = \App\Models\Ibge::all();

        foreach ($ibges as $ibge) {
            $city = City::find($ibge->city_id);
            if ($city) {
                if ($ibge->populacao_total !== null) {
                    $city->population = $ibge->populacao_total;
                }
                if ($city->area > 0 && $city->population !== null) {
                    $city->populational_density = $city->population / $city->area;
                }
                $city->save();
            }
        }

        return redirect()->back()->with('message', 'Dados demográficos das cidades alimentados com sucesso!');
    }

    public function feedCitiesFromCadastur()
    {
        $empresas = \App\Models\CadasturEmpresa::all();
        $count = 0;

        foreach ($empresas as $empresa) {
            if (!Operator::where('cnpj', $empresa->cnpj_cpf)->exists()) {
                Operator::create([
                    'city_id' => $empresa->city_id,
                    'name' => $empresa->nome_fantasia ?: $empresa->razao_social,
                    'address' => $empresa->bairro ?: 'Não informado',
                    'type' => $empresa->categoria,
                    'cnpj' => $empresa->cnpj_cpf,
                    'lat' => $empresa->latitude,
                    'lng' => $empresa->longitude,
                    'show' => true,
                    'is_active' => true,
                ]);
                $count++;
            }
        }

        return redirect()->back()->with('message', "{$count} provedores de turismo gerados a partir do CADASTUR com sucesso!");
    }
}

