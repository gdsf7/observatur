<?php

namespace App\Models\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Recorte por município para um model com `city_id`: o que o painel deixa cada papel ver e mexer.
 *
 * O admin (o super) atravessa o recorte; o gestor (`manager` com cidade) fica só com os registros da
 * cidade dele; qualquer outro usuário não acha nada. O recorte fecha, nunca abre: um papel novo cai
 * no "nada" até alguém decidir o contrário aqui.
 */
trait BelongsToCity
{
    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeManagedBy(Builder $query, User $user): Builder
    {
        if ($user->isAdmin()) {
            return $query;
        }

        if ($user->isManager()) {
            return $query->where($query->qualifyColumn('city_id'), $user->city_id);
        }

        return $query->whereRaw('1 = 0');
    }
}
