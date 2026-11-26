<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DataSyncController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\ManagerController;
use App\Http\Controllers\Admin\ResearchController;
use App\Http\Controllers\Admin\SpotController;
use App\Http\Controllers\Admin\TourismProviderController;
use App\Http\Controllers\API\CadasturController;
use App\Http\Controllers\API\IbgeController;
use App\Http\Controllers\NewAuth\LoginController;
use App\Http\Controllers\NewAuth\LoginOrRegisterController;
use App\Http\Controllers\NewAuth\RegisterController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Welcome\Maincontroller;
use App\Http\Controllers\Welcome\NewsletterController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Route::get('/', function () {
//     return Inertia::render('Welcome', [
//         'canLogin' => Route::has('login'),
//         'canRegister' => Route::has('register'),
//         'laravelVersion' => Application::VERSION,
//         'phpVersion' => PHP_VERSION,
//     ]);
// });

Route::get('/', [Maincontroller::class, 'LandingPage'])->name('LandingPage');

Route::get('/login', [LoginOrRegisterController::class, 'LoginPage'])->name('login');
Route::get('/register', [LoginOrRegisterController::class, 'RegisterPage'])->name('register');

Route::post('/login-submit', [LoginController::class, 'LoginSubmit'])->name('loginSubmit');
Route::post('/register-submit', [RegisterController::class, 'RegisterSubmit'])->name('registerSubmit');
Route::post('/logout', [LoginController::class, 'LogoutSubmit'])->name('logout');

Route::post('/newsletter', [NewsletterController::class, 'subscribe'])
    ->middleware('throttle:newsletter')
    ->name('newsletter.subscribe');

Route::get('/municipio/{public_id}', [Maincontroller::class, 'MunicipioPage'])->name('municipio');
Route::get('/municipio/{public_id}/operadores', [Maincontroller::class, 'MunicipioOperatorsPage'])->name('municipio.operators');

Route::get('/indicators', [Maincontroller::class, 'IndicatorsPage'])->name('indicators');

Route::get('/researchs', [Maincontroller::class, 'ResearchsPage'])->name('researchs');
Route::get('/researchs/{public_id}', [Maincontroller::class, 'ResearchPage'])->name('research');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [Maincontroller::class, 'MyProfilePage'])->name('my-profile');
    Route::post('/profile/request-researcher', [Maincontroller::class, 'requestResearcherStatus'])->name('request-researcher');
    Route::post('/profile/update', [Maincontroller::class, 'updateProfile'])->name('profile.update');
});

// The panel: the admin (the super) and a city manager, who only sees and edits their city's records.
Route::middleware(['auth', 'panel'])->group(function () {
    Route::get('/admin/dashboard', [DashboardController::class, 'AdminDashboardPage'])->name('AdminDashboardPage');
    Route::get('/admin/researcher/all', [ResearchController::class, 'AllResearchersPage'])->name('AllResearchersPage');
    Route::post('/admin/researcher/approve', [ResearchController::class, 'approveResearcher'])->name('approveResearcher');
    Route::post('/admin/researcher/reject', [ResearchController::class, 'rejectResearcher'])->name('rejectResearcher');
    Route::get('/admin/research/all', [ResearchController::class, 'AllResearchsPage'])->name('AllResearchsPage');
    Route::get('/admin/research/publish', [ResearchController::class, 'ResearchPublishPage'])->name('ResearchPublishPage');
    Route::post('/admin/research/publish-post', [ResearchController::class, 'ResearchPublishPost'])->name('ResearchPublishPost');
    Route::get('/admin/tourism-provider/all', [TourismProviderController::class, 'AllTourismProvidersPage'])->name('AllTourismProvidersPage');
    Route::get('/admin/tourism-provider/create', [TourismProviderController::class, 'CreateTourismProviderPage'])->name('CreateTourismProviderPage');
    Route::post('/admin/tourism-provider/create-post', [TourismProviderController::class, 'createTourismProvider'])->name('createTourismProvider');
    Route::get('/admin/spot/all', [SpotController::class, 'AllSpotsPage'])->name('AllSpotsPage');
    Route::get('/admin/spot/create', [SpotController::class, 'SpotCreatePage'])->name('SpotCreatePage');
    Route::post('/admin/spot/create-post', [SpotController::class, 'createSpot'])->name('createSpot');
    Route::get('/admin/spot/edit/{public_id}', [SpotController::class, 'SpotEditPage'])->name('SpotEditPage');
    Route::post('/admin/spot/edit', [SpotController::class, 'editSpot'])->name('editSpot');
    Route::delete('/admin/spot/delete/{public_id}', [SpotController::class, 'deleteSpot'])->name('deleteSpot');
    Route::get('/admin/event/all', [EventController::class, 'AllEventsPage'])->name('AllEventsPage');
    Route::get('/admin/event/create', [EventController::class, 'EventCreatePage'])->name('EventCreatePage');
    Route::post('/admin/event/create-post', [EventController::class, 'createEvent'])->name('createEvent');
    Route::get('/admin/event/edit/{public_id}', [EventController::class, 'EventEditPage'])->name('EventEditPage');
    Route::post('/admin/event/edit', [EventController::class, 'editEvent'])->name('editEvent');
    Route::delete('/admin/event/delete/{public_id}', [EventController::class, 'deleteEvent'])->name('deleteEvent');
    Route::get('/admin/research/edit/{public_id}', [ResearchController::class, 'ResearchEditPage'])->name('ResearchEditPage');
    Route::post('/admin/research/edit', [ResearchController::class, 'editResearch'])->name('editResearch');
    Route::delete('/admin/research/delete/{public_id}', [ResearchController::class, 'deleteResearch'])->name('deleteResearch');
    Route::post('/admin/tourism-provider/approve', [TourismProviderController::class, 'approveTourismProvider'])->name('approveTourismProvider');
    Route::post('/admin/tourism-provider/reject', [TourismProviderController::class, 'rejectTourismProvider'])->name('rejectTourismProvider');
    Route::post('/admin/tourism-provider/show', [TourismProviderController::class, 'showTourismProvider'])->name('showTourismProvider');
    Route::post('/admin/tourism-provider/hide', [TourismProviderController::class, 'hideTourismProvider'])->name('hideTourismProvider');
    Route::get('/admin/tourism-provider/edit/{public_id}', [TourismProviderController::class, 'EditTourismProviderPage'])->name('EditTourismProviderPage');
    Route::post('/admin/tourism-provider/edit', [TourismProviderController::class, 'editTourismProvider'])->name('editTourismProvider');
    Route::delete('/admin/tourism-provider/delete/{public_id}', [TourismProviderController::class, 'deleteTourismProvider'])->name('deleteTourismProvider');
});

// Only the super: external data, the syncs, registering researchers and city managers.
Route::middleware(['auth', 'admin'])->group(function () {
    Route::get('/admin/data/ibge', [DashboardController::class, 'AdminDataIBGEPage'])->name('AdminDataIBGEPage');
    Route::get('/admin/data/cadastur', [DashboardController::class, 'AdminDataCadasturPage'])->name('AdminDataCadasturPage');
    Route::get('/admin/data/caged', [DashboardController::class, 'AdminDataCAGEDPage'])->name('AdminDataCAGEDPage');
    Route::get('/admin/researcher/create', [ResearchController::class, 'CreateResearcherPage'])->name('CreateResearcherPage');
    Route::post('/admin/researcher/create-post', [ResearchController::class, 'createResearcher'])->name('createResearcher');
    Route::post('/sincronizar-ibge', [IbgeController::class, 'sync'])->name('sincronizarIBGE');
    Route::post('/admin/data/feed-ibge', [DataSyncController::class, 'feedCitiesFromIbge'])->name('feedCitiesFromIbge');
    Route::post('/sincronizar-cadastur', [CadasturController::class, 'sync'])->name('sincronizarCadastur');
    Route::post('/admin/data/feed-cadastur', [DataSyncController::class, 'feedCitiesFromCadastur'])->name('feedCitiesFromCadastur');
    Route::post('/sincronizar-caged', [\App\Http\Controllers\API\CagedController::class, 'sync'])->name('sincronizarCaged');

    Route::get('/admin/manager/all', [ManagerController::class, 'AllManagersPage'])->name('AllManagersPage');
    Route::get('/admin/manager/create', [ManagerController::class, 'ManagerCreatePage'])->name('ManagerCreatePage');
    Route::post('/admin/manager/create-post', [ManagerController::class, 'createManager'])->name('createManager');
});

// Route::get('/dashboard', function () {
//     return Inertia::render('Dashboard');
// })->middleware(['auth', 'verified'])->name('dashboard');

// Route::middleware('auth')->group(function () {
//     Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
//     Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
//     Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
// });

// require __DIR__.'/auth.php';
