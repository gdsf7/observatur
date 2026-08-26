<?php

use App\Models\User;
use App\Models\City;
use App\Models\Ibge;
use App\Models\CadasturEmpresa;
use App\Models\Caged;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    // Seed a city
    $this->city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'population' => 16000,
        'region' => 'Quarta Colônia',
        'populational_growth' => -4.07,
        'populational_density' => 30.00,
        'area' => 534.62,
    ]);
});

it('allows admin to sync IBGE data', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    Http::fake([
        'servicodados.ibge.gov.br/*' => Http::response([
            [
                'id' => '93',
                'variavel' => 'População',
                'resultados' => [
                    [
                        'series' => [
                            [
                                'localidade' => ['id' => '4300109'],
                                'serie' => ['2022' => '16041']
                            ]
                        ]
                    ]
                ]
            ],
            [
                'id' => '37',
                'variavel' => 'PIB',
                'resultados' => [
                    [
                        'series' => [
                            [
                                'localidade' => ['id' => '4300109'],
                                'serie' => ['2022' => '648342', '2023' => '780152']
                            ]
                        ]
                    ]
                ]
            ],
            [
                'id' => '6575',
                'variavel' => 'VAB',
                'resultados' => [
                    [
                        'series' => [
                            [
                                'localidade' => ['id' => '4300109'],
                                'serie' => ['2022' => '100000', '2023' => '120000']
                            ]
                        ]
                    ]
                ]
            ],
            [
                'id' => '367',
                'variavel' => 'Empresas',
                'resultados' => [
                    [
                        'series' => [
                            [
                                'localidade' => ['id' => '4300109'],
                                'serie' => ['2024' => '691']
                            ]
                        ]
                    ]
                ]
            ],
            [
                'id' => '707',
                'variavel' => 'Pessoal',
                'resultados' => [
                    [
                        'series' => [
                            [
                                'localidade' => ['id' => '4300109'],
                                'serie' => ['2024' => '3544']
                            ]
                        ]
                    ]
                ]
            ]
        ], 200)
    ]);

    $response = $this->actingAs($admin)->post(route('sincronizarIBGE'));
    $response->assertRedirect();

    $this->assertDatabaseHas('ibges', [
        'city_id' => $this->city->id,
        'populacao_total' => 16041,
        'pib_total' => 780152, // Verifica se pegou o último ano (2023)
        'vab_servicos' => 120000, // Verifica se pegou o último ano (2023)
        'empresas_turismo_ativas' => 691, // Tabela 9509 key 367
        'pessoal_ocupado_turismo' => 3544, // Tabela 9509 key 707
    ]);
});

it('allows admin to sync CADASTUR using fallback if api fails', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    // API returns 401
    Http::fake([
        'dados.gov.br/*' => Http::response([], 401)
    ]);

    $response = $this->actingAs($admin)->post(route('sincronizarCadastur'));
    $response->assertRedirect();

    // Verify fallback processed Agudo
    $this->assertDatabaseHas('cadastur_empresas', [
        'city_id' => $this->city->id,
        'cnpj_cpf' => '22.333.444/0001-55',
        'razao_social' => 'Hotel Colonial Agudo Eireli',
    ]);
});

it('allows admin to sync CAGED from local json', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $response = $this->actingAs($admin)->post(route('sincronizarCaged'));
    $response->assertRedirect();

    $this->assertDatabaseHas('cageds', [
        'city_id' => $this->city->id,
        'competencia' => '202401',
        'cnae_codigo' => '55108',
        'saldo' => 1,
        'estoque' => 24,
    ]);
});
