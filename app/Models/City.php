<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class City extends Model
{
    use HasHashid, HasPublicId;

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
