<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }
}
