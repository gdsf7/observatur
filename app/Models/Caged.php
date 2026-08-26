<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Caged extends Model
{
    protected $fillable = [
        'city_id',
        'competencia',
        'cnae_codigo',
        'admissoes',
        'desligamentos',
        'saldo',
        'estoque',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
