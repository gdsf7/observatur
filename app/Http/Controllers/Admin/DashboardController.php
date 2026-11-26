<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CadasturEmpresa;
use App\Models\Ibge;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function AdminDashboardPage()
    {
        $user = auth()->user();

        // A city manager counts only their city; users and synced records have no city, so the
        // manager's dashboard leaves those two cards out (null).
        $stats = [
            'users' => $user->isAdmin() ? User::count() : null,
            'publications' => Publication::managedBy($user)->count(),
            'operators' => Operator::managedBy($user)->count(),
            'spots' => Spot::managedBy($user)->count(),
            'synced_records' => $user->isAdmin() ? Ibge::count() + CadasturEmpresa::count() : null,
        ];

        return Inertia::render('Admin/DashboardPage', [
            'stats' => $stats,
        ]);
    }

    public function AdminDataIBGEPage()
    {
        return Inertia::render('Admin/IbgeDataPage', [
            'lastSyncedAt' => \App\Models\Ibge::max('updated_at'),
        ]);
    }

    public function AdminDataCadasturPage()
    {
        return Inertia::render('Admin/CadasturDataPage', [
            'lastSyncedAt' => \App\Models\CadasturEmpresa::max('updated_at'),
        ]);
    }

    public function AdminDataCAGEDPage()
    {
        return Inertia::render('Admin/CagedDataPage', [
            'lastSyncedAt' => \App\Models\Caged::max('updated_at'),
        ]);
    }
}
