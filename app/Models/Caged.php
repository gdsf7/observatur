<?php

namespace App\Models;

use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Caged extends Model
{
    use HasPublicId;

    protected $fillable = [
        'city_id',
        'competencia',
        'cnae_codigo',
        'admissoes',
        'desligamentos',
        'saldo',
        'estoque',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
