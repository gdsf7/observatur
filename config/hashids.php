<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Hashids Salt
    |--------------------------------------------------------------------------
    | Este valor é usado para gerar os hashes únicos do projeto.
    | Use uma string longa e aleatória. NUNCA compartilhe este valor.
    |
    */
    'salt' => env('HASHIDS_SALT', env('APP_KEY', 'observatur-default-salt')),

    /*
    |--------------------------------------------------------------------------
    | Hashids Min Hash Length
    |--------------------------------------------------------------------------
    | Comprimento mínimo do hash gerado. 8 caracteres é um bom ponto de partida.
    |
    */
    'length' => 8,

    /*
    |--------------------------------------------------------------------------
    | Hashids Alphabet
    |--------------------------------------------------------------------------
    | Alfabeto usado para gerar os hashes. Omitimos caracteres ambíguos
    | (0, O, I, l) para evitar confusão visual.
    |
    */
    'alphabet' => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789',

];
