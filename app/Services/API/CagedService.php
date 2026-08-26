<?php

namespace App\Services\API;

use App\Models\Caged;
use App\Models\City;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CagedService
{
    public function sincronizarDadosRegiao(): array
    {
        $cities = City::all();
        $registrosProcessados = 0;

        foreach ($cities as $city) {
            Log::info("Sincronizando CAGED para: {$city->name}");
            $registrosProcessados += $this->processarMunicipio($city);
        }

        return [
            'total_processados' => $registrosProcessados
        ];
    }

    private function processarMunicipio(City $city): int
    {
        $contador = 0;
        $nomeLimpo = strtoupper(Str::ascii($city->name));

        try {
            $fallbackPath = database_path('seeders/caged_fallback.json');
            if (file_exists($fallbackPath)) {
                $fallbackData = json_decode(file_get_contents($fallbackPath), true);
                
                $records = collect($fallbackData)->filter(function ($item) use ($nomeLimpo) {
                    return strtoupper(Str::ascii($item['Município'] ?? '')) === $nomeLimpo;
                })->all();

                foreach ($records as $record) {
                    Caged::updateOrCreate(
                        [
                            'city_id' => $city->id,
                            'competencia' => $record['competencia'],
                            'cnae_codigo' => $record['cnae_codigo'],
                        ],
                        [
                            'admissoes' => $record['admissoes'] ?? 0,
                            'desligamentos' => $record['desligamentos'] ?? 0,
                            'saldo' => $record['saldo'] ?? 0,
                            'estoque' => $record['estoque'] ?? 0,
                        ]
                    );
                    $contador++;
                }
            }
            return $contador;
        } catch (\Exception $e) {
            Log::error("Erro no CAGED para {$city->name}: " . $e->getMessage());
            return 0;
        }
    }
}
