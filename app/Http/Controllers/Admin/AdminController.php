<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function AdminDataIbgePage()
    {
        return Inertia::render('Admin/IbgeDataPage');
    }

    public function AdminDataCadasturPage()
    {
        return Inertia::render('Admin/CadasturDataPage');
    }
}
