<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get('/profile');

    $response->assertOk();
});

test('authenticated user can update profile details and upload profile photo', function () {
    Storage::fake('public');

    $user = User::factory()->create([
        'first_name' => 'John',
        'last_name' => 'Doe',
        'email' => 'john@example.com',
    ]);

    $file = UploadedFile::fake()->image('avatar.jpg');

    $response = $this
        ->actingAs($user)
        ->post(route('profile.update'), [
            'first_name' => 'Jane',
            'last_name' => 'Smith',
            'email' => 'jane@example.com',
            'profile_photo' => $file,
            'institution' => 'UFSM',
            'lattes_link' => 'http://lattes.cnpq.br/1234',
            'bio' => 'A geography researcher.',
        ]);

    $response->assertRedirect();

    $user->refresh();

    expect($user->first_name)->toBe('Jane')
        ->and($user->last_name)->toBe('Smith')
        ->and($user->email)->toBe('jane@example.com')
        ->and($user->institution)->toBe('UFSM')
        ->and($user->lattes_link)->toBe('http://lattes.cnpq.br/1234')
        ->and($user->bio)->toBe('A geography researcher.')
        ->and($user->profile_photo)->not->toBeNull();

    Storage::disk('public')->assertExists($user->profile_photo);
});

test('approved researchers with show_on_homepage=true are displayed on landing page', function () {
    $researcher = User::factory()->create([
        'role' => 'researcher',
        'show_on_homepage' => true,
        'first_name' => 'Raquel',
        'last_name' => 'Lunardi',
        'email' => 'raquel.private@example.com',
    ]);

    $hiddenResearcher = User::factory()->create([
        'role' => 'researcher',
        'show_on_homepage' => false,
        'first_name' => 'SecretName',
        'last_name' => 'SecretSurname',
    ]);

    $regularUser = User::factory()->create([
        'role' => 'user',
        'show_on_homepage' => true,
        'first_name' => 'RegularName',
        'last_name' => 'RegularSurname',
    ]);

    $response = $this->get(route('LandingPage'));

    $response->assertOk();
    $response->assertSee('Raquel');
    $response->assertSee('Lunardi');
    $response->assertDontSee('raquel.private@example.com');
    $response->assertDontSee('SecretName');
    $response->assertDontSee('RegularName');
});

test('profile page never sends the Google id or token', function () {
    $user = User::factory()->create([
        'google_id' => 'google-id-123',
        'google_token' => 'google-token-secret',
    ]);

    $response = $this->actingAs($user)->get('/profile');

    $response->assertOk();
    expect($response->viewData('page')['props']['user'])
        ->not->toHaveKey('google_id')
        ->not->toHaveKey('google_token')
        ->and($response->getContent())
        ->not->toContain('google-token-secret')
        ->not->toContain('google-id-123');
});
