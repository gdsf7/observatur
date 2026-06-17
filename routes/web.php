<?php

use App\Http\Controllers\NewAuth\LoginController;
use App\Http\Controllers\NewAuth\LoginOrRegisterController;
use App\Http\Controllers\NewAuth\RegisterController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\API\CadasturController;
use App\Http\Controllers\API\IbgeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Research\ResearchController;
use App\Http\Controllers\Welcome\Maincontroller;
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

Route::get('/city/{id}', [Maincontroller::class, 'CityPage'])->name('city');
Route::get('/city/{id}/providers', [Maincontroller::class, 'CityOperatorsPage'])->name('city.operators');

Route::get('/indicators', [Maincontroller::class, 'IndicatorsPage'])->name('indicators');

Route::get('/researchs', [Maincontroller::class, 'ResearchsPage'])->name('researchs');
Route::get('/researchs/{id}', [Maincontroller::class, 'ResearchPage'])->name('research');

Route::get('/profile', [Maincontroller::class, 'MyProfilePage'])->name('my-profile');
Route::post('/profile/request-researcher', [Maincontroller::class, 'requestResearcherStatus'])->name('request-researcher');

Route::get('/admin/dashboard', [AdminController::class, 'AdminDashboardPage'])->name('AdminDashboardPage');
Route::get('/admin/data/ibge', [AdminController::class, 'AdminDataIBGEPage'])->name('AdminDataIBGEPage');
Route::get('/admin/data/cadastur', [AdminController::class, 'AdminDataCadasturPage'])->name('AdminDataCadasturPage');
Route::get('/admin/data/caged', [AdminController::class, 'AdminDataCAGEDPage'])->name('AdminDataCAGEDPage');

Route::get('/admin/researcher/all', [AdminController::class, 'AllResearchersPage'])->name('AllResearchersPage');
Route::post('/admin/researcher/approve', [AdminController::class, 'approveResearcher'])->name('approveResearcher');
Route::post('/admin/researcher/reject', [AdminController::class, 'rejectResearcher'])->name('rejectResearcher');

Route::get('/admin/research/all', [AdminController::class, 'AllResearchsPage'])->name('AllResearchsPage');
Route::get('/admin/research/publish', [AdminController::class, 'ResearchPublishPage'])->name('ResearchPublishPage');
Route::post('/admin/research/publish-post', [AdminController::class, 'ResearchPublishPost'])->name('ResearchPublishPost');

Route::get('/admin/tourism-provider/all', [AdminController::class, 'AllTourismProvidersPage'])->name('AllTourismProvidersPage');
Route::get('/admin/tourism-provider/create', [AdminController::class, 'CreateTourismProviderPage'])->name('CreateTourismProviderPage');
Route::post('/admin/tourism-provider/create-post', [AdminController::class, 'createTourismProvider'])->name('createTourismProvider');

Route::get('/admin/spot/all', [AdminController::class, 'AllSpotsPage'])->name('AllSpotsPage');
Route::get('/admin/spot/create', [AdminController::class, 'SpotCreatePage'])->name('SpotCreatePage');
Route::post('/admin/spot/create-post', [AdminController::class, 'createSpot'])->name('createSpot');
Route::get('/admin/spot/edit/{id}', [AdminController::class, 'SpotEditPage'])->name('SpotEditPage');
Route::post('/admin/spot/edit', [AdminController::class, 'editSpot'])->name('editSpot');
Route::delete('/admin/spot/delete/{id}', [AdminController::class, 'deleteSpot'])->name('deleteSpot');

Route::get('/admin/research/edit/{id}', [AdminController::class, 'ResearchEditPage'])->name('ResearchEditPage');
Route::post('/admin/research/edit', [AdminController::class, 'editResearch'])->name('editResearch');
Route::delete('/admin/research/delete/{id}', [AdminController::class, 'deleteResearch'])->name('deleteResearch');

Route::post('/admin/tourism-provider/approve', [AdminController::class, 'approveTourismProvider'])->name('approveTourismProvider');
Route::post('/admin/tourism-provider/reject', [AdminController::class, 'rejectTourismProvider'])->name('rejectTourismProvider');
Route::get('/admin/tourism-provider/edit/{id}', [AdminController::class, 'EditTourismProviderPage'])->name('EditTourismProviderPage');
Route::post('/admin/tourism-provider/edit', [AdminController::class, 'editTourismProvider'])->name('editTourismProvider');
Route::delete('/admin/tourism-provider/delete/{id}', [AdminController::class, 'deleteTourismProvider'])->name('deleteTourismProvider');
Route::post('/sincronizar-ibge', [IbgeController::class, 'sync'])->name('sincronizarIBGE');
Route::post('/admin/data/feed-ibge', [AdminController::class, 'feedCitiesFromIbge'])->name('feedCitiesFromIbge');

Route::post('/sincronizar-cadastur', [CadasturController::class, 'sync'])->name('sincronizarCadastur');
Route::post('/admin/data/feed-cadastur', [AdminController::class, 'feedCitiesFromCadastur'])->name('feedCitiesFromCadastur');

// Route::get('/dashboard', function () {
//     return Inertia::render('Dashboard');
// })->middleware(['auth', 'verified'])->name('dashboard');

// Route::middleware('auth')->group(function () {
//     Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
//     Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
//     Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
// });

// require __DIR__.'/auth.php';
