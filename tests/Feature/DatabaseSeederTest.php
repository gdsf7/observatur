<?php

use App\Models\City;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\TestSeeder;
use Illuminate\Support\Facades\Hash;

test('seeds the cities and exactly one admin from config', function () {
    config([
        'auth.admin.email' => 'dono@exemplo.test',
        'auth.admin.password' => 'uma-senha-longa-123',
        'auth.admin.name' => 'Dono',
    ]);

    $this->seed(DatabaseSeeder::class);

    expect(City::count())->toBe(11)
        ->and(User::count())->toBe(1);

    $admin = User::first();

    expect($admin->email)->toBe('dono@exemplo.test')
        ->and($admin->role)->toBe('admin')
        ->and($admin->first_name)->toBe('Dono')
        ->and(Hash::check('uma-senha-longa-123', $admin->password))->toBeTrue();
});

test('seeds the cities and no user when the admin config is empty', function () {
    config([
        'auth.admin.email' => null,
        'auth.admin.password' => null,
        'auth.admin.name' => null,
    ]);

    $this->seed(DatabaseSeeder::class);

    expect(City::count())->toBe(11)
        ->and(User::count())->toBe(0);
});

test('running the seed twice does not duplicate cities or the admin', function () {
    config([
        'auth.admin.email' => 'dono@exemplo.test',
        'auth.admin.password' => 'uma-senha-longa-123',
    ]);

    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(City::count())->toBe(11)
        ->and(User::count())->toBe(1)
        ->and(User::first()->first_name)->toBe('Admin');
});

test('the test seeder refuses to run in production', function () {
    app()->detectEnvironment(fn () => 'production');

    expect(fn () => (new TestSeeder)->run())->toThrow(RuntimeException::class);
    expect(User::count())->toBe(0);
});

test('the test seeder creates the three users with the configured password', function () {
    config(['auth.test_users.password' => 'senha-de-teste-123']);

    $this->seed(TestSeeder::class);

    expect(User::count())->toBe(3);

    foreach (User::all() as $user) {
        expect(Hash::check('senha-de-teste-123', $user->password))->toBeTrue();
    }
});

test('the test seeder uses a random password when none is configured', function () {
    config(['auth.test_users.password' => null]);

    $this->seed(TestSeeder::class);

    expect(User::count())->toBe(3);

    foreach (User::all() as $user) {
        expect(Hash::check('', $user->password))->toBeFalse()
            ->and(Hash::check('password', $user->password))->toBeFalse();
    }
});
