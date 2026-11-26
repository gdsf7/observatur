<?php

it('ships no hardcoded connectivity or payment claims on the city page', function () {
    $component = file_get_contents(resource_path('js/Pages/Main/CityPage.jsx'));

    expect($component)
        ->not->toContain('Excelente (4G/5G)')
        ->not->toContain('Disponível em Praças')
        ->not->toContain('Cartões e Pix')
        ->not->toContain('Sinal Celular')
        ->not->toContain('Wi-Fi Público');
});
