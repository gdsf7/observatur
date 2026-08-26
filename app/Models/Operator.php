<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\HasHashid;

class Operator extends Model
{
    use HasHashid;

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
