<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasHashid, HasPublicId;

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
