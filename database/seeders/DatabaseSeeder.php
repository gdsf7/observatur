<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */

    //  [
    //             'codigo_ibge' => '4316907',
    //             'name' => 'Santa Maria',
    //             'is_quarta_colonia' => false,
    //         ],
    //         [
    //             'codigo_ibge' => '4300109',
    //             'name' => 'Agudo',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4306601',
    //             'name' => 'Dona Francisca',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4307609',
    //             'name' => 'Faxinal do Soturno',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4310751',
    //             'name' => 'Ivorá',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4313102',
    //             'name' => 'Nova Palma',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4314472',
    //             'name' => 'Pinhal Grande',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4315602',
    //             'name' => 'Restinga Sêca',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4318432',
    //             'name' => 'São João do Polêsine',
    //             'is_quarta_colonia' => true,
    //         ],
    //         [
    //             'codigo_ibge' => '4320651',
    //             'name' => 'Silveira Martins',
    //             'is_quarta_colonia' => true,
    //         ],
    public function run(): void
    {
        $cities = [
            [
                'name' => 'Agudo',
                'codigo_ibge' => '4300109',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 16041,
                'populational_growth' => -4.07,
                'populational_density' => 30.00,
                'area' => 534.62,
                'image' => 'images/agudo.jpg',
            ],
            [
                'name' => 'Dona Francisca',
                'codigo_ibge' => '4306601',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 3079,
                'populational_growth' => -3.69,
                'populational_density' => 26.97,
                'area' => 114.15,
                'image' => 'images/dona_franscisca.jpg',
            ],
            [
                'name' => 'Faxinal do Soturno',
                'codigo_ibge' => '4307609',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 6702,
                'populational_growth' => 0.43,
                'populational_density' => 39.54,
                'area' => 169.51,
                'image' => 'images/faxinal_do_soturno.jpg',
            ],
            [
                'name' => 'Ivorá',
                'codigo_ibge' => '4310751',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 1929,
                'populational_growth' => -10.61,
                'populational_density' => 15.69,
                'area' => 122.93,
                'image' => 'images/ivora.jpg',
            ],
            [
                'name' => 'Nova Palma',
                'codigo_ibge' => '4313102',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 5586,
                'populational_growth' => -11.92,
                'populational_density' => 17.76,
                'area' => 314.61,
                'image' => 'images/nova_palma.jpg',
            ],
            [
                'name' => 'Pinhal Grande',
                'codigo_ibge' => '4314472',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 3805,
                'populational_growth' => -15.29,
                'populational_density' => 7.96,
                'area' => 478.11,
                'image' => 'images/pinhal_grande.jpg',
            ],
            [
                'name' => 'Restinga Sêca',
                'codigo_ibge' => '4315602',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 14939,
                'populational_growth' => -5.71,
                'populational_density' => 15.42,
                'area' => 968.62,
                'image' => 'images/restinga_seca.jpg',
            ],
            [
                'name' => 'Paraíso do Sul',
                'codigo_ibge' => '4314027',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 6519,
                'populational_growth' => -14.6,
                'populational_density' => 19.31,
                'area' => 337.53,
                'image' => 'images/paraiso_do_sul.jpg',
            ],
            [
                'name' => 'Santa Maria',
                'codigo_ibge' => '4316907',
                'is_quarta_colonia' => false,
                'region' => 'Central',
                'population' => 271735,
                'populational_growth' => 4.11,
                'populational_density' => 152.64,
                'area' => 1780.19,
                'image' => 'images/santa_maria.png',
            ],
            [
                'name' => 'São João do Polêsine',
                'codigo_ibge' => '4318432',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 2649,
                'populational_growth' => 2.36,
                'populational_density' => 33.82,
                'area' => 78.32,
                'image' => 'images/sao_joao_do_polesine.jpg',
            ],
            [
                'name' => 'Silveira Martins',
                'codigo_ibge' => '4320651',
                'is_quarta_colonia' => true,
                'region' => 'Quarta Colônia',
                'population' => 2028,
                'populational_growth' => -16.47,
                'populational_density' => 17.00,
                'area' => 119.28,
                'image' => 'images/silveira_martins.jpg',
            ],
        ];

        foreach ($cities as $city) {
            City::updateOrCreate(['codigo_ibge' => $city['codigo_ibge']], $city);
        }

        $this->seedAdmin();
    }

    /**
     * Creates (or refreshes) the one real admin from `auth.admin.*`. Reads config(), never env():
     * the production seed runs after config:cache (backend.md section 9). Without e-mail and password
     * no admin is created.
     */
    private function seedAdmin(): void
    {
        $email = config('auth.admin.email');
        $password = config('auth.admin.password');

        if (blank($email) || blank($password)) {
            $this->command?->warn('ADMIN_EMAIL/ADMIN_PASSWORD not set: no admin user was created.');

            return;
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'first_name' => config('auth.admin.name') ?: 'Admin',
                'last_name' => '',
                'password' => $password,
                'role' => 'admin',
            ],
        );
    }
}
