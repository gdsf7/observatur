<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function AdminDashboardPage()
    {
        return Inertia::render('Admin/DashboardPage');
    }

    public function AdminDataIBGEPage()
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
}
