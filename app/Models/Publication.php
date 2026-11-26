<?php

namespace App\Models;

use App\Models\Concerns\HasHashid;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Publication extends Model
{
    use HasHashid, HasPublicId;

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
