<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Operator extends Model
{
    use HasHashid, HasPublicId;

    protected $appends = ['hashid'];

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
