<?php

use App\Models\City;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * O id que sai para URL, payload e formulário é o `public_id` (UUID v7, `HasPublicId`); o `id`
 * inteiro fica no servidor como chave primária e FK.
 *
 * Os casos com dataset percorrem todo model de `app/Models`, e não uma lista escrita à mão: um
 * model novo entra sozinho na conferência. A armadilha que eles travam é a do `HasUuids` puro,
 * que faria da chave primária um UUID e quebraria toda FK inteira do banco.
 */
/**
 * @return array<string, mixed>
 */
function publicIdCityAttributes(string $name): array
{
    return [
        'name' => $name,
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ];
}

function publicIdCity(string $name): City
{
    return City::create(publicIdCityAttributes($name));
}

dataset('todos os models', function () {
    return collect(glob(__DIR__.'/../../app/Models/*.php'))
        ->map(fn (string $path) => 'App\\Models\\'.basename($path, '.php'))
        ->filter(fn (string $class) => is_subclass_of($class, Model::class))
        ->mapWithKeys(fn (string $class) => [class_basename($class) => [$class]])
        ->all();
});

dataset('models com id público', function () {
    return collect(glob(__DIR__.'/../../app/Models/*.php'))
        ->map(fn (string $path) => 'App\\Models\\'.basename($path, '.php'))
        ->filter(fn (string $class) => in_array(HasPublicId::class, class_uses_recursive($class), true))
        ->mapWithKeys(fn (string $class) => [class_basename($class) => [$class]])
        ->all();
});

it('uses HasPublicId exactly in the models whose table has a public_id column', function (string $class) {
    $hasColumn = Schema::hasColumn((new $class)->getTable(), 'public_id');

    expect(in_array(HasPublicId::class, class_uses_recursive($class), true))->toBe($hasColumn);
})->with('todos os models');

it('keeps the integer primary key and a unique public_id column', function (string $class) {
    $model = new $class;
    $uniqueOnPublicId = collect(Schema::getIndexes($model->getTable()))
        ->contains(fn (array $index) => $index['unique'] && $index['columns'] === ['public_id']);

    expect($model->getKeyName())->toBe('id')
        ->and($model->getKeyType())->toBe('int')
        ->and($model->getIncrementing())->toBeTrue()
        ->and($model->uniqueIds())->toBe(['public_id'])
        ->and($uniqueOnPublicId)->toBeTrue();
})->with('models com id público');

it('generates a version 7 uuid on create and keeps it on update', function () {
    $city = publicIdCity('Cidade');
    $publicId = $city->public_id;

    $city->update(['name' => 'Cidade Nova']);

    expect(Str::isUuid($publicId, 7))->toBeTrue()
        ->and($city->id)->toBeInt()
        ->and($city->fresh()->public_id)->toBe($publicId)
        ->and(publicIdCity('Outra')->public_id)->not->toBe($publicId);
});

it('keeps a public id given explicitly', function () {
    $publicId = (string) Str::uuid7();

    // Fora do `$fillable` de propósito: só quem grava sabendo o que faz escolhe o id público.
    $city = (new City)->forceFill([...publicIdCityAttributes('Cidade'), 'public_id' => $publicId]);
    $city->save();

    expect($city->fresh()->public_id)->toBe($publicId);
});

it('gives a replicated model its own public id', function () {
    $city = publicIdCity('Cidade');

    $copy = $city->replicate()->fill(['name' => 'Cópia']);
    $copy->save();

    expect($copy->public_id)->not->toBe($city->public_id)
        ->and(Str::isUuid($copy->public_id))->toBeTrue();
});

it('finds a model by its public id', function () {
    $city = publicIdCity('Cidade');
    publicIdCity('Outra');

    expect(City::wherePublicId($city->public_id)->sole()->is($city))->toBeTrue();
});

/**
 * Link adulterado e query string chegam como qualquer coisa — inclusive array. Nada disso
 * pode virar erro de SQL: quem chama espera "não encontrado" e responde 404.
 */
it('finds nothing for a value that is not a uuid', function (mixed $value) {
    publicIdCity('Cidade');

    expect(City::wherePublicId($value)->exists())->toBeFalse();
})->with([
    'texto' => 'nao-e-uuid',
    'id numérico' => '1',
    'vazio' => '',
    'nulo' => null,
    'array' => [['1']],
]);

it('drops the values that are not uuids from a list', function () {
    $first = publicIdCity('Cidade');
    $second = publicIdCity('Outra');

    $found = City::wherePublicIdIn([$first->public_id, 'nao-e-uuid', null, $second->public_id])
        ->orderBy('id')
        ->pluck('id')
        ->all();

    expect($found)->toBe([$first->id, $second->id])
        ->and(City::wherePublicIdIn(['nao-e-uuid', '1'])->exists())->toBeFalse();
});
