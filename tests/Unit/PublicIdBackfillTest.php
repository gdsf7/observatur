<?php

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * The `public_id` migration over rows that already exist. It runs outside the `RefreshDatabase`
 * transaction on purpose: on SQLite the `->change()` rebuilds each table, and inside a transaction
 * the foreign keys can't be switched off, so dropping `cities` would cascade-delete its children and
 * the check would pass over the rows that survived.
 */
uses(TestCase::class, DatabaseMigrations::class);

const PUBLIC_ID_MIGRATION = 'database/migrations/2026_11_26_000001_add_public_id_to_public_tables.php';

it('gives every existing row its own public id without losing any row', function () {
    Artisan::call('migrate:rollback', ['--path' => PUBLIC_ID_MIGRATION]);

    $now = now();
    $cityIds = [];
    foreach (['Agudo', 'Faxinal do Soturno'] as $index => $name) {
        $cityIds[] = DB::table('cities')->insertGetId([
            'name' => $name,
            'codigo_ibge' => '430010'.$index,
            'is_quarta_colonia' => true,
            'region' => 'Quarta Colônia',
            'populational_growth' => 0.5,
            'populational_density' => 20.0,
            'area' => 300.0,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    foreach ($cityIds as $index => $cityId) {
        DB::table('spots')->insert(['city_id' => $cityId, 'name' => 'Ponto', 'type' => 'Natureza', 'address' => 'Rua A', 'lat' => '-29.6', 'lng' => '-53.2', 'created_at' => $now, 'updated_at' => $now]);
        DB::table('operators')->insert(['city_id' => $cityId, 'name' => 'Prestador', 'address' => 'Rua B', 'type' => 'Hospedagem', 'created_at' => $now, 'updated_at' => $now]);
        DB::table('publications')->insert(['title' => 'Boletim', 'description' => 'Resumo', 'city_id' => $cityId, 'created_at' => $now, 'updated_at' => $now]);
        DB::table('events')->insert(['city_id' => $cityId, 'name' => 'Festa', 'start_date' => '2026-12-01', 'end_date' => '2026-12-02', 'local' => 'Praça', 'created_at' => $now, 'updated_at' => $now]);
        DB::table('users')->insert(['first_name' => 'Pessoa', 'last_name' => (string) $index, 'email' => "pessoa{$index}@example.com", 'password' => 'x', 'city_id' => $cityId, 'created_at' => $now, 'updated_at' => $now]);
        DB::table('ibges')->insert(['city_id' => $cityId, 'ano_referencia' => 2023, 'created_at' => $now, 'updated_at' => $now]);
        DB::table('cageds')->insert(['city_id' => $cityId, 'competencia' => '202310', 'cnae_codigo' => '55108', 'created_at' => $now, 'updated_at' => $now]);
    }

    $tables = ['cities', 'spots', 'operators', 'publications', 'events', 'users', 'ibges', 'cageds'];
    $before = collect($tables)->mapWithKeys(fn (string $table) => [$table => DB::table($table)->count()]);

    Artisan::call('migrate', ['--path' => PUBLIC_ID_MIGRATION]);

    foreach ($tables as $table) {
        $publicIds = DB::table($table)->pluck('public_id');

        expect($publicIds)->toHaveCount($before[$table])
            ->and($before[$table])->toBe(2)
            ->and($publicIds->filter(fn ($value) => is_string($value) && Str::isUuid($value, 7)))->toHaveCount(2)
            ->and($publicIds->unique())->toHaveCount(2);

        $column = collect(Schema::getColumns($table))->firstWhere('name', 'public_id');
        $uniqueOnPublicId = collect(Schema::getIndexes($table))
            ->contains(fn (array $index) => $index['unique'] && $index['columns'] === ['public_id']);

        expect($column['nullable'])->toBeFalse()
            ->and($uniqueOnPublicId)->toBeTrue();
    }
});
