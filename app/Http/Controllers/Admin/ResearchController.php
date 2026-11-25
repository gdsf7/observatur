<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Publication;
use App\Models\City;
use App\Models\User;
use App\Http\Requests\Admin\Research\PublishResearchRequest;
use App\Http\Requests\Admin\Research\UpdateResearchRequest;
use App\Http\Requests\Admin\Research\CreateResearcherRequest;
use App\Services\HashidsService;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ResearchController extends Controller
{
    public function AllResearchersPage()
    {
        return redirect()->route('AllResearchsPage', ['tab' => 'researchers']);
    }

    public function approveResearcher(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $user = User::findOrFail($id);
        $user->role = 'researcher';
        $user->save();

        return back()->with('message', 'Pesquisador aprovado com sucesso!');
    }

    public function rejectResearcher(Request $request)
    {
        $id = HashidsService::decode($request->id);
        if (!$id) {
            abort(404);
        }

        $user = User::findOrFail($id);
        $user->role = 'user';
        $user->save();

        return back()->with('message', 'Solicitação de pesquisador rejeitada com sucesso!');
    }

    public function AllResearchsPage(Request $request)
    {
        $publications = Publication::with('city')->orderBy('created_at', 'desc')->get()->map(function ($pub) {
            return [
                'hashid' => $pub->hashid,
                'title' => $pub->title,
                'description' => $pub->description,
                'type' => $pub->type,
                'file_path' => $pub->file_path,
                'cover_image' => $pub->cover_image,
                'authors' => $pub->authors,
                'is_featured' => $pub->is_featured,
                'city' => $pub->city ? [
                    'hashid' => $pub->city->hashid,
                    'name' => $pub->city->name,
                ] : null,
            ];
        });

        $researchers = User::whereIn('role', ['researcher', 'pending_researcher'])->get()->map(function ($u) {
            return [
                'hashid' => $u->hashid,
                'first_name' => $u->first_name,
                'last_name' => $u->last_name,
                'email' => $u->email,
                'role' => $u->role,
                'profile_photo_url' => $u->profile_photo_url,
                'bio' => $u->bio,
                'lattes_link' => $u->lattes_link,
                'institution' => $u->institution,
                'show_on_homepage' => $u->show_on_homepage,
            ];
        });

        return Inertia::render('Admin/AllResearchsPage', [
            'publications' => $publications,
            'researchers' => $researchers,
            'defaultTab' => $request->query('tab', 'pesquisas'),
        ]);
    }

    public function CreateResearcherPage()
    {
        return Inertia::render('Admin/ResearcherCreatePage');
    }

    public function createResearcher(CreateResearcherRequest $request)
    {
        User::create([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'password' => bcrypt($request->password),
            'role' => 'researcher',
        ]);

        return redirect()->route('AllResearchsPage', ['tab' => 'researchers'])->with('message', 'Pesquisador cadastrado com sucesso!');
    }

    public function ResearchPublishPage()
    {
        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/ResearchPublishPage', ['cities' => $cities]);
    }

    public function ResearchPublishPost(PublishResearchRequest $request)
    {
        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('publications', 'public');
        }

        $coverPath = null;
        if ($request->hasFile('cover_image')) {
            $coverPath = $request->file('cover_image')->store('publications/covers', 'public');
        }

        Publication::create([
            'title' => $request->title,
            'description' => $request->description,
            'type' => $request->type,
            'file_path' => $filePath,
            'cover_image' => $coverPath,
            'authors' => $request->authors,
            'metadata' => $request->metadata,
            'city_id' => $request->decoded_city_id,
            'is_featured' => $request->has('is_featured') ? $request->is_featured : false,
        ]);

        return redirect()->route('AllResearchsPage')->with('message', 'Publicação cadastrada com sucesso!');
    }

    public function ResearchEditPage($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $pub = Publication::findOrFail($id);

        $pubData = [
            'hashid' => $pub->hashid,
            'title' => $pub->title,
            'description' => $pub->description,
            'type' => $pub->type,
            'file_path' => $pub->file_path,
            'cover_image' => $pub->cover_image,
            'authors' => $pub->authors,
            'metadata' => $pub->metadata,
            'city_id' => $pub->city ? $pub->city->hashid : null,
            'is_featured' => $pub->is_featured,
        ];

        $cities = City::all()->map(function ($city) {
            return [
                'hashid' => $city->hashid,
                'name' => $city->name,
            ];
        });

        return Inertia::render('Admin/ResearchEditPage', [
            'publication' => $pubData,
            'cities' => $cities
        ]);
    }

    public function editResearch(UpdateResearchRequest $request)
    {
        $pub = Publication::findOrFail($request->decoded_id);

        $data = [
            'title' => $request->title,
            'description' => $request->description,
            'type' => $request->type,
            'authors' => $request->authors,
            'metadata' => $request->metadata,
            'city_id' => $request->decoded_city_id,
            'is_featured' => $request->has('is_featured') ? $request->is_featured : false,
        ];

        if ($request->hasFile('file')) {
            if ($pub->file_path) {
                Storage::disk('public')->delete($pub->file_path);
            }
            $data['file_path'] = $request->file('file')->store('publications', 'public');
        }

        if ($request->hasFile('cover_image')) {
            if ($pub->cover_image) {
                Storage::disk('public')->delete($pub->cover_image);
            }
            $data['cover_image'] = $request->file('cover_image')->store('publications/covers', 'public');
        }

        $pub->update($data);

        return redirect()->route('AllResearchsPage')->with('message', 'Pesquisa atualizada com sucesso!');
    }

    public function deleteResearch($hashid)
    {
        $id = HashidsService::decode($hashid);
        if (!$id) {
            abort(404);
        }

        $pub = Publication::findOrFail($id);
        if ($pub->file_path) {
            Storage::disk('public')->delete($pub->file_path);
        }
        if ($pub->cover_image) {
            Storage::disk('public')->delete($pub->cover_image);
        }

        $pub->delete();

        return back()->with('message', 'Pesquisa excluída com sucesso!');
    }
}
