<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\HasHashid;

class Spot extends Model
{
    use HasHashid;

    protected $appends = ['hashid'];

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
