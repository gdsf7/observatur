<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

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
        // Implementation
        return back();
    }

    public function rejectResearcher(Request $request)
    {
        // Implementation
        return back();
    }

    public function AllResearchsPage()
    {
        return Inertia::render('Admin/AllResearchsPage');
    }

    public function ResearchPublishPage()
    {
        return Inertia::render('Admin/ResearchPublishPage');
    }

    public function ResearchPublishPost(Request $request)
    {
        // Implementation
        return back();
    }

    public function AllTourismProvidersPage()
    {
        return Inertia::render('Admin/AllTourismProvidersPage');
    }

    public function approveTourismProvider(Request $request)
    {
        // Implementation
        return back();
    }

    public function rejectTourismProvider(Request $request)
    {
        // Implementation
        return back();
    }

    public function EditTourismProviderPage($id)
    {
        // For now rendering a placeholder
        return Inertia::render('Admin/TourismProviderEditPage', ['id' => $id]);
    }

    public function editTourismProvider(Request $request)
    {
        // Implementation
        return back();
    }
}
