<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\API\CagedService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class CagedController extends Controller
{
    protected CagedService $cagedService;

    public function __construct(CagedService $cagedService)
    {
        $this->cagedService = $cagedService;
    }

    /**
     * Acionado pelo botão "Sincronizar CAGED" no painel admin
     */
    public function sync(): RedirectResponse
    {
        try {
            $resultado = $this->cagedService->sincronizarDadosRegiao();

            return redirect()->back()->with('success', "Sincronização concluída! {$resultado['total_processados']} registros do CAGED atualizados.");

        } catch (\Exception $e) {
            Log::error('Falha crítica na sincronização do CAGED: ' . $e->getMessage());

            return redirect()->back()->with('error', 'Ocorreu um erro ao tentar sincronizar os dados do CAGED. Verifique os logs.');
        }
    }
}
