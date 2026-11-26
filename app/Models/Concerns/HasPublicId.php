<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Str;

/**
 * Identificador público do model: um UUID v7 gravado em `public_id`, que é o que vai para
 * URL, payload e formulário. O `id` inteiro continua sendo a chave primária e a FK de todo o
 * banco, mas não sai do servidor.
 *
 * Substitui o Hashids, que derivava o identificador do próprio `id`: o hash dependia de um
 * salt que nunca podia mudar, era reversível por quem tivesse o salt e entregava a contagem
 * de registros de cada tabela.
 *
 * O `HasUuids` sozinho transformaria a chave primária em UUID: ele trata como chave as
 * colunas de `uniqueIds()`, e por padrão essa lista é a própria chave. Aqui ela é só
 * `public_id`, então `getKeyType()` e `getIncrementing()` seguem `int` e `true` — o
 * `PublicIdTest` falha se algum model perder essa garantia. O valor é gerado no insert, antes
 * dos eventos, e vale também com `WithoutModelEvents`; insert cru (`DB::table`) não passa por
 * aqui e precisa mandar o `public_id` ele mesmo.
 */
trait HasPublicId
{
    use HasUuids;

    /**
     * @return list<string>
     */
    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    /**
     * Busca pelo id público. Valor que não é UUID não chega ao banco: um link adulterado ou um
     * array vindo da query string viraria erro de SQL, e não o "não encontrado" de quem chama.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeWherePublicId(Builder $query, mixed $publicId): Builder
    {
        if (! is_string($publicId) || ! Str::isUuid($publicId)) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where($query->qualifyColumn('public_id'), $publicId);
    }

    /**
     * Mesma regra de `wherePublicId()` para uma lista: o que não é UUID sai dela, e a lista
     * vazia não acha nada.
     *
     * @param  Builder<static>  $query
     * @param  array<int, mixed>  $publicIds
     * @return Builder<static>
     */
    public function scopeWherePublicIdIn(Builder $query, array $publicIds): Builder
    {
        return $query->whereIn($query->qualifyColumn('public_id'), self::validPublicIds($publicIds));
    }

    /**
     * Só os valores com formato de UUID, sem repetição.
     *
     * @param  array<int, mixed>  $values
     * @return list<string>
     */
    public static function validPublicIds(array $values): array
    {
        return array_values(array_unique(array_filter(
            $values,
            fn ($value) => is_string($value) && Str::isUuid($value),
        )));
    }
}
