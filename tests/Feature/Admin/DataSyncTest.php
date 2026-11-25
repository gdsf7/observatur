<?php

use App\Models\User;
use App\Models\City;
use App\Models\Ibge;
use App\Models\CadasturEmpresa;
use App\Models\Caged;
use Illuminate\Database\QueryException;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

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

/**
 * Captures every log entry written during the test as "message + JSON context".
 *
 * @param  array<int, string>  $logged
 */
function captureCadasturLogs(array &$logged): void
{
    Log::listen(function (MessageLogged $event) use (&$logged) {
        $logged[] = $event->message.' '.json_encode($event->context, JSON_UNESCAPED_UNICODE);
    });
}

function cadasturApiRecord(array $overrides = []): array
{
    return array_merge([
        'Município' => 'SANTA MARIA',
        'CNPJ' => '11.222.333/0001-44',
        'Razão Social' => 'Pousada Teste Ltda',
        'Nome Fantasia' => 'Pousada Teste',
        'Prestador' => 'Meio de Hospedagem',
        'Situação' => 'REGULAR',
        'Telefone' => '(55) 99999-1234',
        'E-mail' => 'pessoa.privada@example.com',
        'Bairro' => 'Centro',
        'Lat' => '-29.68',
        'Long' => '-53.80',
    ], $overrides);
}

it('never writes CADASTUR contact data to the log and logs only counts', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    City::create([
        'name' => 'Santa Maria',
        'codigo_ibge' => '4316907',
        'is_quarta_colonia' => false,
        'population' => 270000,
        'region' => 'Central',
        'populational_growth' => 0,
        'populational_density' => 150.00,
        'area' => 1780.00,
    ]);

    Http::fake([
        'dados.gov.br/*' => Http::response([
            'success' => true,
            'result' => ['records' => [
                cadasturApiRecord(),
                cadasturApiRecord(['CNPJ' => '', 'Telefone' => '(55) 98888-0000', 'E-mail' => 'sem.cnpj@example.com']),
            ]],
        ], 200),
    ]);

    $logged = [];
    captureCadasturLogs($logged);
    $this->actingAs($admin)->post(route('sincronizarCadastur'))->assertRedirect();

    $everything = implode("\n", $logged);
    expect($everything)
        ->not->toContain('pessoa.privada@example.com')
        ->not->toContain('99999-1234')
        ->not->toContain('sem.cnpj@example.com')
        ->not->toContain('98888-0000');

    expect($logged)->toContain(
        'CADASTUR Santa Maria: 2 recebidos, 1 gravados, 1 pulados (sem CNPJ) []'
    );
});

it('does not log the SQL bindings when a CADASTUR record fails to save', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    Http::fake([
        'dados.gov.br/*' => Http::response([
            'success' => true,
            'result' => ['records' => [cadasturApiRecord(['Município' => 'AGUDO'])]],
        ], 200),
    ]);

    CadasturEmpresa::saving(function () {
        throw new QueryException(
            'sqlite',
            'insert into "cadastur_empresas" ("telefone", "email") values (?, ?)',
            ['(55) 99999-1234', 'pessoa.privada@example.com'],
            new PDOException('SQLSTATE[HY000]: General error')
        );
    });

    $logged = [];
    captureCadasturLogs($logged);
    $this->actingAs($admin)->post(route('sincronizarCadastur'))->assertRedirect();

    $everything = implode("\n", $logged);
    expect($everything)
        ->not->toContain('pessoa.privada@example.com')
        ->not->toContain('99999-1234')
        ->toContain('Erro no CADASTUR para Agudo');
});

it('returns 403 when a non-admin triggers the CADASTUR sync', function () {
    $user = User::factory()->create(['role' => 'user']);
    Http::fake();

    $this->actingAs($user)->post(route('sincronizarCadastur'))->assertStatus(403);

    Http::assertNothingSent();
    expect(CadasturEmpresa::count())->toBe(0);
});

it('does not duplicate CADASTUR records when the sync runs twice', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    Http::fake([
        'dados.gov.br/*' => Http::response([
            'success' => true,
            'result' => ['records' => [
                cadasturApiRecord(['Município' => 'AGUDO']),
                cadasturApiRecord(['Município' => 'AGUDO', 'CNPJ' => '55.666.777/0001-88']),
            ]],
        ], 200),
    ]);

    $this->actingAs($admin)->post(route('sincronizarCadastur'))->assertRedirect();

    $logged = [];
    captureCadasturLogs($logged);
    $this->actingAs($admin)->post(route('sincronizarCadastur'))->assertRedirect();

    expect(CadasturEmpresa::count())->toBe(2);
    expect($logged)->toContain('CADASTUR Agudo: 2 recebidos, 2 gravados, 0 pulados (sem CNPJ) []');
    expect(implode("\n", $logged))->not->toContain('Erro no CADASTUR');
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
