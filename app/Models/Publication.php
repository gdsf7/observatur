<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\HasHashid;

class Publication extends Model
{
    use HasHashid;

    protected $appends = ['hashid'];

    protected $fillable = [
        'title',
        'description',
        'type',
        'file_path',
    ];
}
