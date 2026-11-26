<?php

namespace App\Models;

use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class City extends Model
{
    use HasPublicId;

    /**
     * The integer keys never leave the server: the record goes out by its `public_id`.
     *
     * @var list<string>
     */
    protected $hidden = ['id'];

    protected $fillable = [
        'name',
        'codigo_ibge',
        'is_quarta_colonia',
        'population',
        'region',
        'populational_growth',
        'populational_density',
        'area',
        'image',
        'index_uri',
    ];

    /**
     * The cities a user may save records in on the panel: every city for the admin, only theirs
     * for a manager, none for any other role.
     *
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeManageableBy(Builder $query, User $user): Builder
    {
        if ($user->isAdmin()) {
            return $query;
        }

        if ($user->isManager()) {
            return $query->whereKey($user->city_id);
        }

        return $query->whereRaw('1 = 0');
    }

    public function operators()
    {
        return $this->hasMany(Operator::class);
    }

    public function publications(): HasMany
    {
        return $this->hasMany(Publication::class);
    }

    public function spots()
    {
        return $this->hasMany(Spot::class);
    }

    public function ibge()
    {
        return $this->hasOne(Ibge::class);
    }

    public function ibgeHistory()
    {
        return $this->hasMany(Ibge::class)->orderBy('ano_referencia', 'desc');
    }

    public function events()
    {
        return $this->hasMany(Event::class);
    }

    public function cageds()
    {
        return $this->hasMany(Caged::class)->orderBy('competencia', 'desc');
    }
}
