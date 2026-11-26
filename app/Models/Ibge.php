<?php

namespace App\Models;

use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Model;

class Ibge extends Model
{
    use HasPublicId;

    /**
     * The integer keys never leave the server: the record goes out by its `public_id`.
     *
     * @var list<string>
     */
    protected $hidden = ['id', 'city_id'];

    protected $fillable = [
        'city_id',
        'ano_referencia',
        'populacao_total',
        'pib_total',
        'vab_servicos',
        'empresas_turismo_ativas',
        'pessoal_ocupado_turismo',
    ];

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
