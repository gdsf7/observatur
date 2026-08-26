<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\HasHashid;

class Event extends Model
{
    use HasHashid;

    protected $appends = ['hashid'];

    protected $fillable = [
        'city_id',
        'name',
        'start_date',
        'end_date',
        'local',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
