<?php

namespace App\Http\Controllers\Welcome;

use App\Http\Controllers\Controller;
use App\Models\City;
use Illuminate\Http\Request;
use Inertia\Inertia;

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

    public function CityPage($id){
        $city = City::with(['ibge', 
            'operators' => function($q) {
                $q->where('is_active', true)->take(5);
            },
            'spots' => function($q) {
                $q->take(10);
            }
        ])->find($id);
        
        if ($city && $city->image) {
            $city->image = asset($city->image);
        }
        
        return Inertia::render('Main/CityPage', [
            'city' => $city
        ]);
    }

    public function CityOperatorsPage($id){
        $city = City::with(['operators' => function($q) {
            $q->where('is_active', true);
        }])->find($id);
        
        if ($city && $city->image) {
            $city->image = asset($city->image);
        }
        
        return Inertia::render('Main/CityOperatorsPage', [
            'city' => $city
        ]);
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
