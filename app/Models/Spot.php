<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Spot extends Model
{
    use HasHashid, HasPublicId;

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
