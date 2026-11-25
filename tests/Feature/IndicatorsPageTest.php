<?php

it('renders the public indicators page instead of a server error', function () {
    $response = $this->get(route('indicators'));

    $response->assertOk();
    expect($response->viewData('page')['component'])->toBe('Main/IndicatorsPage');
});

it('opens the indicators page for a guest without asking for login', function () {
    $this->assertGuest();

    $this->get('/indicators')->assertOk();
});
