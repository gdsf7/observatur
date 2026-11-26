<?php

use App\Models\User;

test('login screen can be rendered', function () {
    $response = $this->get('/login');

    $response->assertStatus(200);
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create([
        'password' => bcrypt('password'),
    ]);

    $response = $this->post('/login-submit', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('LandingPage'));
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post('/login-submit', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('an invalid password returns the credential error under the email field', function () {
    $user = User::factory()->create();

    $response = $this->from('/login')->post('/login-submit', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertRedirect('/login');
    $response->assertSessionHasErrors(['email' => 'E-mail ou senha incorretos.']);
    $this->assertGuest();
});

test('an empty login form is rejected before any attempt is counted', function () {
    $response = $this->from('/login')->post('/login-submit', [
        'email' => '',
        'password' => '',
    ]);

    $response->assertRedirect('/login');
    $response->assertSessionHasErrors(['email', 'password']);
    $this->assertGuest();
});

test('login is locked after five failed attempts per email and ip', function () {
    $user = User::factory()->create([
        'password' => bcrypt('password'),
    ]);

    foreach (range(1, 5) as $attempt) {
        $this->post('/login-submit', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);
    }

    $response = $this->from('/login')->post('/login-submit', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect('/login');
    $response->assertSessionHasErrors('email');
    expect(session('errors')->first('email'))
        ->toMatch('/^Muitas tentativas\. Tente de novo em \d+ segundos\.$/');
    $this->assertGuest();
});

test('the lockout is per email, so another account can still log in from the same ip', function () {
    $locked = User::factory()->create();
    $other = User::factory()->create([
        'password' => bcrypt('password'),
    ]);

    foreach (range(1, 5) as $attempt) {
        $this->post('/login-submit', [
            'email' => $locked->email,
            'password' => 'wrong-password',
        ]);
    }

    $this->post('/login-submit', [
        'email' => $other->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($other);
});

test('a successful login clears the failed attempts counter', function () {
    $user = User::factory()->create([
        'password' => bcrypt('password'),
    ]);

    foreach (range(1, 4) as $attempt) {
        $this->post('/login-submit', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);
    }

    $this->post('/login-submit', [
        'email' => $user->email,
        'password' => 'password',
    ]);
    $this->assertAuthenticatedAs($user);

    $this->post('/logout');

    $this->post('/login-submit', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->post('/login-submit', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});

test('a successful login regenerates the session id', function () {
    $user = User::factory()->create([
        'password' => bcrypt('password'),
    ]);

    $cookie = config('session.cookie');
    $before = $this->get('/login')->getCookie($cookie)->getValue();

    // Control: a request that carries the session and does not log in keeps its id,
    // so a changed id below means the login renewed it.
    $failed = $this->withCookie($cookie, $before)->post('/login-submit', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);
    $this->assertGuest();
    expect($failed->getCookie($cookie)->getValue())->toBe($before);

    $succeeded = $this->withCookie($cookie, $before)->post('/login-submit', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
    expect($succeeded->getCookie($cookie)->getValue())->not->toBe($before);
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});
