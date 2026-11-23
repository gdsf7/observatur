<?php

namespace App\Http\Controllers\Welcome;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Operator;
use Illuminate\Http\Request;
use Inertia\Inertia;

use App\Services\HashidsService;

class Maincontroller extends Controller
{
    public function LandingPage(){
        $cities = City::all();
        $publications = \App\Models\Publication::orderBy('created_at', 'desc')->take(3)->get();
        return Inertia::render('Main/LandingPage', [
            'cities' => $cities,
            'publications' => $publications
        ]);
    }

    public function MunicipioPage($hashid){
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $city = City::with(['ibge', 'ibgeHistory', 'cageds', 
            'events',
            'operators' => function($q) {
                $q->where('is_active', true)->take(5);
            },
            'spots' => function($q) {
                $q->take(10);
            }
        ])->find($id);
        
        if (!$city) {
            abort(404);
        }

        if ($city->image) {
            $city->image = asset($city->image);
        }
        
        return Inertia::render('Main/CityPage', [
            'city' => $this->withPublicOperators($city),
        ]);
    }

    public function MunicipioOperatorsPage($hashid){
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $city = City::with(['operators' => function($q) {
            $q->where('is_active', true);
        }])->find($id);
        
        if (!$city) {
            abort(404);
        }

        if ($city->image) {
            $city->image = asset($city->image);
        }
        
        return Inertia::render('Main/CityOperatorsPage', [
            'city' => $this->withPublicOperators($city),
        ]);
    }

    /**
     * Na página pública o prestador vai sem CNPJ, e com `show` desligado vai também sem endereço e
     * sem coordenadas: o que a tela não mostra não pode sair do servidor, porque a prop do Inertia é
     * lida por qualquer um no código-fonte da página.
     *
     * @return array<string, mixed>
     */
    private function withPublicOperators(City $city): array
    {
        $data = $city->toArray();
        $data['operators'] = $city->operators
            ->map(fn (Operator $operator): array => [
                'hashid' => $operator->hashid,
                'name' => $operator->name,
                'type' => $operator->type,
                'show' => (bool) $operator->show,
                'address' => $operator->show ? $operator->address : null,
                'lat' => $operator->show ? $operator->lat : null,
                'lng' => $operator->show ? $operator->lng : null,
            ])
            ->values()
            ->all();

        return $data;
    }

    public function ResearchsPage(){
        $publications = \App\Models\Publication::orderBy('created_at', 'desc')->get();
        return Inertia::render('Main/ResearchesPage', [
            'publications' => $publications
        ]);
    }

    public function ResearchPage($hashid){
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $publication = \App\Models\Publication::findOrFail($id);
        return redirect('/storage/' . $publication->file_path);
    }

    public function MyProfilePage(Request $request)
    {
        return Inertia::render('Main/ProfilePage', [
            'user' => $request->user(),
        ]);
    }

    public function requestResearcherStatus(Request $request)
    {
        $user = $request->user();
        if ($user && $user->role === 'user') {
            $user->role = 'pending_researcher';
            $user->save();
        }

        return redirect()->back()->with('message', 'Solicitação enviada com sucesso!');
    }
}
