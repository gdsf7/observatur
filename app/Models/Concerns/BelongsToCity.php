<?php

namespace App\Models\Concerns;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * City cut for a model with `city_id`: what the panel lets each role see and change.
 *
 * The admin (the super) crosses the cut; a manager with a city keeps only the records of their
 * city; any other user finds nothing. The cut closes, never opens: a new role falls into "nothing"
 * until someone decides otherwise here.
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
