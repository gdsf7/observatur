<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Ibge;
use App\Models\CadasturEmpresa;
use App\Models\Operator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DataSyncController extends Controller
{
    public function feedCitiesFromIbge()
    {
        $ibges = Ibge::all();
        $count = 0;

        DB::transaction(function () use ($ibges, &$count) {
            foreach ($ibges as $ibge) {
                $city = City::find($ibge->city_id);
                if ($city) {
                    $updated = false;
                    if ($ibge->populacao_total !== null && $city->population !== $ibge->populacao_total) {
                        $city->population = $ibge->populacao_total;
                        $updated = true;
                    }
                    if ($city->area > 0 && $city->population !== null) {
                        $newDensity = $city->population / $city->area;
                        if ($city->populational_density !== $newDensity) {
                            $city->populational_density = $newDensity;
                            $updated = true;
                        }
                    }
                    if ($updated) {
                        $city->save();
                        $count++;
                    }
                }
            }
        });

        Log::info("Alimentação de dados do IBGE concluída: {$count} municípios atualizados.");

        return redirect()->back()->with('message', "Dados demográficos de {$count} municípios alimentados com sucesso!");
    }

    public function feedCitiesFromCadastur()
    {
        $empresas = CadasturEmpresa::all();
        $count = 0;

        DB::transaction(function () use ($empresas, &$count) {
            foreach ($empresas as $empresa) {
                if (!Operator::where('cnpj', $empresa->cnpj_cpf)->exists()) {
                    Operator::create([
                        'city_id' => $empresa->city_id,
                        'name' => $empresa->nome_fantasia ?: $empresa->razao_social,
                        'address' => $empresa->bairro ?: 'Não informado',
                        'type' => $empresa->categoria,
                        'cnpj' => $empresa->cnpj_cpf,
                        'lat' => $empresa->latitude,
                        'lng' => $empresa->longitude,
                        'show' => false, // RN03: Oculta por padrão para guias e serviços itinerantes
                        'is_active' => true,
                    ]);
                    $count++;
                }
            }
        });

        Log::info("Alimentação de dados do CADASTUR concluída: {$count} operadores de turismo importados.");

        return redirect()->back()->with('message', "{$count} provedores de turismo gerados a partir do CADASTUR com sucesso (geolocalização oculta por padrão).");
    }
}
