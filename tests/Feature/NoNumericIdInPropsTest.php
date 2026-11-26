<?php

use App\Models\Caged;
use App\Models\City;
use App\Models\Event;
use App\Models\Ibge;
use App\Models\Operator;
use App\Models\Publication;
use App\Models\Spot;
use App\Models\User;
use Illuminate\Support\Facades\Schema;

/**
 * No page sends an integer id: every record goes to the browser by its `public_id`. The check walks
 * every prop of the page, so a relation serialized whole (the city page's IBGE, CAGED and events,
 * the shared `auth.user`) is covered too, and so is the retired `hashid` key.
 */
function numericIdViolations(mixed $value, string $path = 'props'): array
{
    if (! is_array($value)) {
        return [];
    }

    $violations = [];
    foreach ($value as $key => $item) {
        $here = "{$path}.{$key}";
        if (is_string($key)) {
            $isIdKey = $key === 'id' || str_ends_with($key, '_id');
            $isNumeric = is_int($item) || (is_string($item) && ctype_digit($item));
            if (($isIdKey && $isNumeric) || $key === 'hashid') {
                $violations[] = $here;
            }
        }
        $violations = [...$violations, ...numericIdViolations($item, $here)];
    }

    return $violations;
}

beforeEach(function () {
    $this->city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
    Ibge::create(['city_id' => $this->city->id, 'ano_referencia' => 2023, 'populacao_total' => 16000]);
    Caged::create(['city_id' => $this->city->id, 'competencia' => '202310', 'cnae_codigo' => '55108', 'admissoes' => 3, 'desligamentos' => 1, 'saldo' => 2, 'estoque' => 40]);
    Event::create(['city_id' => $this->city->id, 'name' => 'Festa', 'start_date' => '2026-12-01', 'end_date' => '2026-12-02', 'local' => 'Praça']);
    $this->spot = Spot::create(['city_id' => $this->city->id, 'name' => 'Cascata', 'type' => 'Natureza', 'address' => 'Estrada Geral', 'lat' => '-29.6', 'lng' => '-53.2', 'show' => true]);
    $this->operator = Operator::create(['city_id' => $this->city->id, 'name' => 'Pousada', 'address' => 'Rua A', 'type' => 'Hospedagem', 'show' => true, 'is_active' => true]);
    $this->publication = Publication::create(['title' => 'Boletim', 'description' => 'Resumo', 'type' => 'Boletim', 'file_path' => 'publications/boletim.pdf']);
    $this->publication->forceFill(['city_id' => $this->city->id])->save();

    User::factory()->create(['role' => 'researcher', 'show_on_homepage' => true, 'city_id' => $this->city->id]);
    $this->user = User::factory()->create(['role' => 'user', 'city_id' => $this->city->id]);
    $this->admin = User::factory()->create(['role' => 'admin', 'city_id' => $this->city->id]);
});

dataset('páginas públicas', [
    'home' => [fn () => route('LandingPage')],
    'município' => [fn () => route('municipio', ['public_id' => test()->city->public_id])],
    'prestadores do município' => [fn () => route('municipio.operators', ['public_id' => test()->city->public_id])],
    'publicações' => [fn () => route('researchs')],
    'indicadores' => [fn () => route('indicators')],
]);

dataset('páginas do admin', [
    'dashboard' => [fn () => route('AdminDashboardPage')],
    'pontos' => [fn () => route('AllSpotsPage')],
    'novo ponto' => [fn () => route('SpotCreatePage')],
    'editar ponto' => [fn () => route('SpotEditPage', ['public_id' => test()->spot->public_id])],
    'prestadores' => [fn () => route('AllTourismProvidersPage')],
    'novo prestador' => [fn () => route('CreateTourismProviderPage')],
    'editar prestador' => [fn () => route('EditTourismProviderPage', ['public_id' => test()->operator->public_id])],
    'publicações' => [fn () => route('AllResearchsPage')],
    'publicar' => [fn () => route('ResearchPublishPage')],
    'editar publicação' => [fn () => route('ResearchEditPage', ['public_id' => test()->publication->public_id])],
]);

it('sends no integer id to a visitor', function (Closure $url) {
    $response = $this->get($url());

    $response->assertOk();
    expect(numericIdViolations($response->viewData('page')['props']))->toBe([]);
})->with('páginas públicas');

it('sends no integer id to a signed-in user, auth.user included', function (Closure $url) {
    $response = $this->actingAs($this->user->fresh())->get($url());

    $response->assertOk();
    $props = $response->viewData('page')['props'];
    expect(numericIdViolations($props))->toBe([])
        ->and($props['auth']['user']['public_id'])->toBe($this->user->public_id)
        ->and($props['auth']['user']['first_name'])->toBe($this->user->first_name);

    // Only the integer keys leave auth.user here: every other column it sent before still goes
    // (narrowing it to what the screens use is another task). `google_id` and `google_token` are
    // left out of the comparison on purpose: they must not reach a prop (security.md §8), and
    // this test neither requires them nor is the place that removes them.
    $notCompared = ['google_id', 'google_token'];
    $expectedKeys = collect(Schema::getColumnListing('users'))
        ->diff(['id', 'city_id', 'password', 'remember_token', ...$notCompared])
        ->push('profile_photo_url')
        ->sort()->values()->all();
    $sentKeys = collect(array_keys($props['auth']['user']))->diff($notCompared)->sort()->values()->all();

    expect(array_values(array_diff($expectedKeys, $sentKeys)))->toBe([])
        ->and(array_values(array_diff($sentKeys, $expectedKeys)))->toBe([]);
})->with('páginas públicas');

it('sends no integer id on the profile page', function () {
    $response = $this->actingAs($this->user)->get(route('my-profile'));

    $response->assertOk();
    expect(numericIdViolations($response->viewData('page')['props']))->toBe([]);
});

it('sends no integer id to the admin', function (Closure $url) {
    $response = $this->actingAs($this->admin)->get($url());

    $response->assertOk();
    expect(numericIdViolations($response->viewData('page')['props']))->toBe([]);
})->with('páginas do admin');

it('keeps the IBGE, CAGED and events of the city page, each by its public id', function () {
    $city = $this->get(route('municipio', ['public_id' => $this->city->public_id]))->viewData('page')['props']['city'];

    expect($city['ibge']['public_id'])->toBeString()
        ->and($city['ibge_history'][0]['public_id'])->toBeString()
        ->and($city['cageds'][0]['public_id'])->toBeString()
        ->and($city['events'][0]['public_id'])->toBeString()
        ->and($city['public_id'])->toBe($this->city->public_id);
});

it('catches an integer id and the hashid key wherever they are', function () {
    expect(numericIdViolations(['a' => ['id' => 1, 'b' => [['city_id' => '7']]], 'hashid' => 'x', 'public_id' => 'u']))
        ->toBe(['props.a.id', 'props.a.b.0.city_id', 'props.hashid']);
});
