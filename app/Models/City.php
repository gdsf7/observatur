<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class City extends Model
{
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
}
