<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Operator extends Model
{
    protected $fillable = [
        'city_id',
        'name',
        'address',
        'type',
        'cnpj',
        'lat',
        'lng',
        'show',
        'is_active',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
