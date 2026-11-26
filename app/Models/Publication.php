<?php

namespace App\Models;

use App\Models\Concerns\BelongsToCity;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Publication extends Model
{
    use BelongsToCity, HasPublicId;

    /**
     * The integer keys never leave the server: the record goes out by its `public_id`.
     *
     * @var list<string>
     */
    protected $hidden = ['id', 'city_id'];

    protected $fillable = [
        'title',
        'description',
        'type',
        'file_path',
        'city_id',
    ];

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }
}
