<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Manager\CreateManagerRequest;
use App\Models\City;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * City managers: the admin (the super) lists them and registers a new one, picking the city.
 */
class ManagerController extends Controller
{
    public function AllManagersPage(): Response
    {
        $managers = User::where('role', 'manager')->with('city')->orderBy('first_name')->get()
            ->map(fn (User $manager) => [
                'public_id' => $manager->public_id,
                'first_name' => $manager->first_name,
                'last_name' => $manager->last_name,
                'email' => $manager->email,
                'city' => $manager->city ? [
                    'public_id' => $manager->city->public_id,
                    'name' => $manager->city->name,
                ] : null,
            ]);

        return Inertia::render('Admin/AllManagersPage', ['managers' => $managers]);
    }

    public function ManagerCreatePage(): Response
    {
        // Every registered city, as the other panel forms offer (City::all()); no is_quarta_colonia cut.
        $cities = City::orderBy('name')->get()->map(fn (City $city) => [
            'public_id' => $city->public_id,
            'name' => $city->name,
        ]);

        return Inertia::render('Admin/ManagerCreatePage', ['cities' => $cities]);
    }

    public function createManager(CreateManagerRequest $request): RedirectResponse
    {
        User::create([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'password' => $request->password,
            'role' => 'manager',
            'city_id' => $request->decoded_city_id,
        ]);

        return redirect()->route('AllManagersPage')->with('message', 'Gestor cadastrado com sucesso!');
    }
}
