<?php

namespace App\Http\Controllers\Welcome;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class Maincontroller extends Controller
{
    /**
     * IBGE code of Santa Maria: outside the Quarta Colônia, but listed on the home with it.
     */
    private const SANTA_MARIA_IBGE = '4316907';

    public function LandingPage()
    {
        // The home lists the Quarta Colônia cities and Santa Maria, never any other city in the table.
        $cities = City::where(fn (Builder $query): Builder => $query
            ->where('is_quarta_colonia', true)
            ->orWhere('codigo_ibge', self::SANTA_MARIA_IBGE))
            ->get();
        $publications = \App\Models\Publication::orderBy('created_at', 'desc')->take(3)->get();
        $researchers = \App\Models\User::where('role', 'researcher')
            ->where('show_on_homepage', true)
            ->get()
            ->map(function ($r) {
                return [
                    'public_id' => $r->public_id,
                    'first_name' => $r->first_name,
                    'last_name' => $r->last_name,
                    'profile_photo_url' => $r->profile_photo_url,
                    'bio' => $r->bio,
                    'lattes_link' => $r->lattes_link,
                    'institution' => $r->institution,
                ];
            });

        return Inertia::render('Main/LandingPage', [
            'cities' => $cities,
            'publications' => $publications,
            'researchers' => $researchers,
            'stats' => $this->homeStats(),
        ]);
    }

    /**
     * The numbers of the home's indicator block, every one counted from the database:
     * - cities: only the Quarta Colônia ones (`is_quarta_colonia = true`);
     * - spots: those of a Quarta Colônia city, hidden or not, as the public city page lists them
     *   all (`show` hides only the address there);
     * - operators: the active ones of a Quarta Colônia city, the same set the public city page lists;
     * - publications: all of them, not scoped by `is_quarta_colonia`, as the public publications
     *   page lists every published study.
     *
     * @return array{cities: int, spots: int, operators: int, publications: int}
     */
    private function homeStats(): array
    {
        $inQuartaColonia = fn (Builder $query): Builder => $query->where('is_quarta_colonia', true);

        return [
            'cities' => City::where('is_quarta_colonia', true)->count(),
            'spots' => Spot::whereHas('city', $inQuartaColonia)->count(),
            'operators' => Operator::where('is_active', true)->whereHas('city', $inQuartaColonia)->count(),
            'publications' => Publication::count(),
        ];
    }

    /**
     * Public page of one city, found by its `public_id`: a value that isn't a UUID or points to no
     * city is a 404. Every record on the page is identified by its `public_id`: the models hide
     * their integer keys (`id`, `city_id`), so they never leave the server.
     */
    public function MunicipioPage(string $public_id)
    {
        $city = City::wherePublicId($public_id)->with(['ibge', 'ibgeHistory', 'cageds',
            'events',
            'operators' => function ($q) {
                $q->where('is_active', true)->take(5);
            },
            'spots' => function ($q) {
                $q->take(10);
            },
        ])->firstOrFail();

        if ($city->image) {
            $city->image = asset($city->image);
        }

        return Inertia::render('Main/CityPage', [
            'city' => $this->withPublicSpots($city, $this->withPublicOperators($city)),
        ]);
    }

    /**
     * Na página pública o ponto turístico com `show` desligado continua na lista, mas vai sem
     * endereço e sem coordenadas, como o prestador: o que a tela não mostra não sai do servidor.
     * O `show` vai como booleano, para a tela nunca receber um 0. Vai só o que a tela usa: uma
     * coluna nova em `spots` não chega à página pública sem alguém decidir.
     *
     * @param  array<string, mixed>  $data  a cidade já serializada
     * @return array<string, mixed>
     */
    private function withPublicSpots(City $city, array $data): array
    {
        $data['spots'] = $city->spots
            ->map(fn (Spot $spot): array => [
                'public_id' => $spot->public_id,
                'name' => $spot->name,
                'type' => $spot->type,
                'external_link' => $spot->external_link,
                'show' => (bool) $spot->show,
                'address' => $spot->show ? $spot->address : null,
                'lat' => $spot->show ? $spot->lat : null,
                'lng' => $spot->show ? $spot->lng : null,
            ])
            ->values()
            ->all();

        return $data;
    }

    public function MunicipioOperatorsPage(string $public_id)
    {
        $city = City::wherePublicId($public_id)->with(['operators' => function ($q) {
            $q->where('is_active', true);
        }])->firstOrFail();

        if ($city->image) {
            $city->image = asset($city->image);
        }

        return Inertia::render('Main/CityOperatorsPage', [
            'city' => $this->withPublicOperators($city),
        ]);
    }

    /**
     * Na página pública o prestador vai sem CNPJ, e com `show` desligado vai também sem endereço e
     * sem coordenadas: o que a tela não mostra não pode sair do servidor, porque a prop do Inertia é
     * lida por qualquer um no código-fonte da página.
     *
     * @return array<string, mixed>
     */
    private function withPublicOperators(City $city): array
    {
        $data = $city->toArray();
        $data['operators'] = $city->operators
            ->map(fn (Operator $operator): array => [
                'public_id' => $operator->public_id,
                'name' => $operator->name,
                'type' => $operator->type,
                'show' => (bool) $operator->show,
                'address' => $operator->show ? $operator->address : null,
                'lat' => $operator->show ? $operator->lat : null,
                'lng' => $operator->show ? $operator->lng : null,
            ])
            ->values()
            ->all();

        return $data;
    }

    /**
     * Public page for the region's indicators. Until the indicators are built,
     * it only tells the visitor the section is under construction.
     */
    public function IndicatorsPage(): Response
    {
        return Inertia::render('Main/IndicatorsPage');
    }

    /**
     * Public, paginated list of the research publications, newest first.
     * Publications are not scoped by is_quarta_colonia: every published study is listed.
     * A page past the last one redirects to the last page instead of an empty list.
     */
    public function ResearchsPage(): Response|RedirectResponse
    {
        $publications = Publication::with('city:id,name')
            ->latest()
            ->latest('id')
            ->paginate(12)
            ->through(fn (Publication $publication) => [
                'public_id' => $publication->public_id,
                'title' => $publication->title,
                'type' => $publication->type,
                'city' => $publication->city?->name,
                'created_at' => $publication->created_at?->toIso8601String(),
                'has_file' => (bool) $publication->file_path,
            ]);

        if ($publications->currentPage() > $publications->lastPage()) {
            return redirect()->route('researchs', ['page' => $publications->lastPage()]);
        }

        return Inertia::render('Main/ResearchesPage', [
            'publications' => $publications,
        ]);
    }

    public function ResearchPage(string $public_id)
    {
        $publication = Publication::wherePublicId($public_id)->firstOrFail();

        return redirect('/storage/'.$publication->file_path);
    }

    public function MyProfilePage(Request $request)
    {
        return Inertia::render('Main/ProfilePage', [
            'user' => $request->user(),
        ]);
    }

    public function requestResearcherStatus(Request $request)
    {
        $user = $request->user();
        if ($user && $user->role === 'user') {
            $user->role = 'pending_researcher';
            $user->save();
        }

        return redirect()->back()->with('message', 'Solicitação enviada com sucesso!');
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,'.$user->id],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'bio' => ['nullable', 'string'],
            'lattes_link' => ['nullable', 'string', 'max:255'],
            'institution' => ['nullable', 'string', 'max:255'],
            'show_on_homepage' => ['nullable', 'boolean'],
        ]);

        if ($request->hasFile('profile_photo')) {
            if ($user->profile_photo) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($user->profile_photo);
            }
            $validated['profile_photo'] = $request->file('profile_photo')->store('users', 'public');
        } else {
            unset($validated['profile_photo']);
        }

        if ($user->role === 'researcher' || $user->role === 'admin') {
            $validated['show_on_homepage'] = $request->boolean('show_on_homepage');
        } else {
            $validated['show_on_homepage'] = false;
        }

        $user->update($validated);

        return redirect()->back()->with('message', 'Perfil atualizado com sucesso!');
    }
}
