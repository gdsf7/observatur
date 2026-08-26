<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\API\CadasturService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class CadasturController extends Controller
{
    protected CadasturService $cadasturService;

    public function __construct(CadasturService $cadasturService)
    {
        $this->cadasturService = $cadasturService;
    }

    public function sync(): RedirectResponse
    {
        try {
            $resultado = $this->cadasturService->sincronizarDadosRegiao();

            return redirect()->back()->with('success', "Sincronização do CADASTUR concluída! {$resultado['total_processados']} empresas atualizadas na região.");

        } catch (\Exception $e) {
            Log::error('Falha crítica na chamada da API do CADASTUR: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Ocorreu um erro ao tentar sincronizar o CADASTUR. Verifique os logs.');
        }
    }
}