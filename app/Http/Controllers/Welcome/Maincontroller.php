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
        return Inertia::render('Main/LandingPage', [
            'cities' => $cities
        ]);
    }

    public function CityPage($id){
        $city = City::find($id);
        // dd($city->toArray());
        $city->image = asset($city->image);
        // dd($city->toArray());
        return Inertia::render('Main/CityPage', [
            'city' => $city
        ]);
    }
}
