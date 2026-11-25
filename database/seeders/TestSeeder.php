<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Users for MANUAL testing (the staging runs it after the default seed). Never runs in production:
 * these accounts exist in every copy of the staging database.
 *
 * The password comes from `auth.test_users.password` (TEST_USERS_PASSWORD). Without it the password
 * is random and nobody can log in to these accounts. Reads config(), never env() (backend.md section 9).
 */
class TestSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('TestSeeder must not run in production.');
        }

        $password = config('auth.test_users.password') ?: Str::random(40);
        $agudo = City::where('name', 'Agudo')->first();

        $users = [
            [
                'first_name' => 'João',
                'last_name' => 'da Silva',
                'email' => 'admin@email.com',
                'role' => 'admin',
                'city_id' => null,
            ],
            [
                'first_name' => 'Maria',
                'last_name' => 'da Silva',
                'email' => 'cityadmin@email.com',
                'role' => 'manager',
                'city_id' => $agudo?->id,
            ],
            [
                'first_name' => 'Pedro',
                'last_name' => 'da Silva',
                'email' => 'user@email.com',
                'role' => 'user',
                'city_id' => null,
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user + ['password' => $password],
            );
        }
    }
}
