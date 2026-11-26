<?php

namespace App\Models;

use App\Models\Concerns\BelongsToCity;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Operator extends Model
{
    use BelongsToCity, HasPublicId;

    /**
     * The integer keys never leave the server: the record goes out by its `public_id`.
     *
     * @var list<string>
     */
    protected $hidden = ['id', 'city_id'];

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
