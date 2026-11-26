<?php

use App\Models\City;
use App\Models\Publication;
use Illuminate\Support\Str;

function makeListedPublication(array $attributes = [], ?City $city = null): Publication
{
    $publication = Publication::create(array_merge([
        'title' => 'Boletim do turismo',
        'description' => 'Resumo do boletim',
        'type' => 'Boletim',
        'file_path' => 'publications/boletim.pdf',
    ], $attributes));

    if ($city) {
        $publication->forceFill(['city_id' => $city->id])->save();
    }

    return $publication;
}

it('ships a real page component for the public publications page', function () {
    $component = file_get_contents(resource_path('js/Pages/Main/ResearchesPage.jsx'));

    expect($component)->toContain('export default');
});

it('lists publications with title, type, city and date, linked by public_id', function () {
    $city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'population' => 16000,
        'region' => 'Quarta Colônia',
        'populational_growth' => -4.07,
        'populational_density' => 30.00,
        'area' => 534.62,
    ]);
    $publication = makeListedPublication(['title' => 'Perfil da demanda turística'], $city);

    $response = $this->get(route('researchs'));

    $response->assertOk();
    $page = $response->viewData('page');
    expect($page['component'])->toBe('Main/ResearchesPage');

    $items = $page['props']['publications']['data'];
    expect($items)->toHaveCount(1);
    expect($items[0])->toMatchArray([
        'public_id' => $publication->public_id,
        'title' => 'Perfil da demanda turística',
        'type' => 'Boletim',
        'city' => 'Agudo',
        'has_file' => true,
    ]);
    expect($items[0]['created_at'])->not->toBeNull();
    expect($items[0])->not->toHaveKeys(['id', 'city_id', 'file_path']);
});

it('shows a publication without city or file without breaking', function () {
    makeListedPublication(['file_path' => null]);

    $items = $this->get(route('researchs'))->viewData('page')['props']['publications']['data'];

    expect($items[0]['city'])->toBeNull();
    expect($items[0]['has_file'])->toBeFalse();
});

it('returns an empty list when there is no publication', function () {
    $response = $this->get(route('researchs'));

    $response->assertOk();
    expect($response->viewData('page')['props']['publications']['data'])->toBe([]);
    expect($response->viewData('page')['props']['publications']['total'])->toBe(0);
});

it('paginates the publications, newest first', function () {
    foreach (range(1, 13) as $n) {
        makeListedPublication(['title' => "Publicação {$n}"])
            ->forceFill(['created_at' => now()->subDays(13 - $n)])
            ->save();
    }

    $first = $this->get(route('researchs'))->viewData('page')['props']['publications'];
    expect($first['data'])->toHaveCount(12);
    expect($first['data'][0]['title'])->toBe('Publicação 13');
    expect($first['last_page'])->toBe(2);

    $second = $this->get(route('researchs', ['page' => 2]))->viewData('page')['props']['publications'];
    expect($second['data'])->toHaveCount(1);
    expect($second['data'][0]['title'])->toBe('Publicação 1');
});

it('keeps every publication on exactly one page when they share the same creation time', function () {
    $sameMoment = now()->subDay();
    foreach (range(1, 13) as $n) {
        makeListedPublication(['title' => "Publicação {$n}"])
            ->forceFill(['created_at' => $sameMoment])
            ->save();
    }

    $first = $this->get(route('researchs'))->viewData('page')['props']['publications']['data'];
    $second = $this->get(route('researchs', ['page' => 2]))->viewData('page')['props']['publications']['data'];
    $titles = array_merge(array_column($first, 'title'), array_column($second, 'title'));

    expect($titles)->toHaveCount(13);
    expect(array_unique($titles))->toHaveCount(13);
    expect($first[0]['title'])->toBe('Publicação 13');
});

it('sends a page past the last one back to the last page', function () {
    foreach (range(1, 13) as $n) {
        makeListedPublication(['title' => "Publicação {$n}"]);
    }

    $this->get(route('researchs', ['page' => 3]))
        ->assertRedirect(route('researchs', ['page' => 2]));
});

it('sends a page past the first one back to page 1 when there is no publication', function () {
    $this->get(route('researchs', ['page' => 3]))
        ->assertRedirect(route('researchs', ['page' => 1]));
});

it('opens the publications page for a guest', function () {
    $this->assertGuest();

    $this->get('/researchs')->assertOk();
});

it('opens a publication by its public id, sending the browser to its file', function () {
    $publication = makeListedPublication();

    $this->get(route('research', ['public_id' => $publication->public_id]))
        ->assertRedirect('/storage/publications/boletim.pdf');
});

it('answers 404 to a publication public id that is not a uuid or points to nothing', function (Closure $publicId) {
    makeListedPublication();

    $this->get(route('research', ['public_id' => $publicId()]))->assertNotFound();
})->with([
    'not a uuid' => [fn (): string => '!!invalid!!'],
    'raw numeric id' => [fn (): string => (string) Publication::first()->id],
    'uuid of a missing publication' => [fn (): string => (string) Str::uuid7()],
]);
