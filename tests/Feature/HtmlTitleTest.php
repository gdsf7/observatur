<?php

use Inertia\Ssr\Gateway;
use Inertia\Ssr\Response as SsrResponse;

/**
 * Binds a server-side render that answers with the given head (or with nothing).
 */
function fakeSsrHead(?string $head): void
{
    app()->instance(Gateway::class, new class($head) implements Gateway
    {
        public function __construct(private ?string $head) {}

        public function dispatch(array $page): ?SsrResponse
        {
            return $this->head === null ? null : new SsrResponse($this->head, '<div id="app"></div>');
        }
    });
}

it('renders one title, the page one, when the server-side render brings it', function () {
    fakeSsrHead('<title inertia>Indicadores - ObservaTur</title>');

    $html = $this->get(route('indicators'))->assertOk()->getContent();

    expect(substr_count($html, '<title'))->toBe(1)
        ->and($html)->toContain('<title inertia>Indicadores - ObservaTur</title>');
});

it('falls back to the app name when the server-side render brings no title', function () {
    fakeSsrHead('<meta name="description" content="x">');

    $html = $this->get(route('indicators'))->assertOk()->getContent();

    expect(substr_count($html, '<title'))->toBe(1)
        ->and($html)->toContain('<title inertia>'.e(config('app.name')).'</title>');
});

it('falls back to the app name when the server-side render is off', function () {
    fakeSsrHead(null);

    $html = $this->get(route('indicators'))->assertOk()->getContent();

    expect(substr_count($html, '<title'))->toBe(1)
        ->and($html)->toContain('<title inertia>'.e(config('app.name')).'</title>');
});
