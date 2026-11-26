<?php

/**
 * The admin screens read and send each record's `public_id`. The controllers never send `id`, so a
 * screen that reads `x.id`, builds `{ id: … }` or reads the retired `hashid` key sends nothing the
 * server can find — the create and edit forms broke this way before.
 */
it('reads and sends only the public id in the admin screens', function (string $page) {
    $source = file_get_contents(resource_path("js/Pages/Admin/{$page}.jsx"));

    expect($source)->not->toMatch('/\.id\b/')
        ->not->toMatch('/\bid:/')
        ->not->toMatch('/hashid/i');
})->with([
    'AllSpotsPage',
    'SpotCreatePage',
    'SpotEditPage',
    'AllTourismProvidersPage',
    'TourismProviderCreatePage',
    'TourismProviderEditPage',
    'AllResearchsPage',
    'ResearchEditPage',
    'AllEventsPage',
    'EventCreatePage',
    'EventEditPage',
]);
