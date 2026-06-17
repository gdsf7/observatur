<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CadasturEmpresa extends Model
{
    protected $fillable = [
        'city_id',
        'cnpj_cpf',
        'razao_social',
        'nome_fantasia',
        'categoria',
        'situacao',
        'telefone',
        'email',
        'bairro',
        'latitude',
        'longitude',
    ];
}
