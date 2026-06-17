<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\API\IbgeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class IbgeController extends Controller
{
    protected IbgeService $ibgeService;

    // Injetamos o Service direto no construtor
    public function __construct(IbgeService $ibgeService)
    {
        $this->ibgeService = $ibgeService;
    }

    /**
     * Acionado pelo botão "Sincronizar IBGE" no painel admin
     */
   public function sync(): RedirectResponse // <-- Mudamos o tipo de retorno
    {
        try {
            $resultado = $this->ibgeService->sincronizarDadosRegiao();

            // Redireciona de volta com uma mensagem de sucesso
            return redirect()->back()->with('success', "Sincronização concluída! {$resultado['total_processados']} cidades atualizadas.");

        } catch (\Exception $e) {
            Log::error('Falha crítica na chamada da API do IBGE: ' . $e->getMessage());

            // Redireciona de volta com uma mensagem de erro
            return redirect()->back()->with('error', 'Ocorreu um erro ao tentar sincronizar os dados. Verifique os logs.');
        }
    }
}
