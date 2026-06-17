<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Spot extends Model
{
    protected $fillable = [
        'city_id',
        'name',
        'type',
        'address',
        'lat',
        'lng',
        'image',
        'show',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
