<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function AdminDashboardPage()
    {
        $stats = [
            'users' => \App\Models\User::count(),
            'publications' => \App\Models\Publication::count(),
            'operators' => \App\Models\Operator::count(),
            'spots' => \App\Models\Spot::count(),
            'synced_records' => \App\Models\Ibge::count() + \App\Models\CadasturEmpresa::count(),
        ];

        return Inertia::render('Admin/DashboardPage', [
            'stats' => $stats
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
