<?php

namespace App\Services\API;

use Illuminate\Support\Facades\Http;
use App\Models\CadasturEmpresa;
use App\Models\City;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CadasturService
{
   // A URL base da API CKAN do Governo Federal
    private string $baseUrl = 'https://dados.gov.br/api/3/action/datastore_search';
    
    // ATENÇÃO: Esse ID muda quando o Ministério atualiza a planilha no portal dados.gov.br
    // Este é um ID de exemplo para o RS. Se der erro no futuro, procure o novo ID na página do Cadastur.
    private string $resourceIdRs = 'a99185fb-5b3d-4c31-b684-245c36511fc5';

    public function sincronizarDadosRegiao(): array
    {
        $cities = City::all();
        $empresasAtualizadas = 0;

        foreach ($cities as $city) {
            Log::info("Buscando CADASTUR para: {$city->name}");
            $empresasAtualizadas += $this->processarMunicipio($city);
        }

        return [
            'total_processados' => $empresasAtualizadas
        ];
    }

    private function processarMunicipio(City $city): int
    {
        $contador = 0;
        
        // A API do Governo exige nome em MAIÚSCULO e SEM ACENTO (ex: SAO JOAO DO POLESINE)
        $nomeLimpo = strtoupper(Str::ascii($city->name));

        try {
            $data = null;
            try {
                // Monta a requisição usando o filtro de município
                $response = Http::timeout(10)->get($this->baseUrl, [
                    'resource_id' => $this->resourceIdRs,
                    'filters' => json_encode(['Município' => $nomeLimpo]),
                    'limit' => 5000 // Para garantir que traz todas de uma vez
                ]);
                if ($response->successful()) {
                    $data = $response->json();
                }
            } catch (\Exception $e) {
                Log::warning("Chamada externa do CADASTUR falhou: " . $e->getMessage() . ". Usando fallback local.");
            }

            // Se falhou ou retornou erro (como 401), carregamos o fallback local
            if (empty($data) || empty($data['success']) || empty($data['result']['records'])) {
                $fallbackPath = database_path('seeders/cadastur_fallback.json');
                if (file_exists($fallbackPath)) {
                    $fallbackData = json_decode(file_get_contents($fallbackPath), true);
                    $records = collect($fallbackData)->filter(function ($item) use ($nomeLimpo) {
                        return strtoupper(Str::ascii($item['Município'] ?? '')) === $nomeLimpo;
                    })->values()->all();

                    $data = [
                        'success' => true,
                        'result' => [
                            'records' => $records
                        ]
                    ];
                }
            }


            $recebidos = 0;
            $pulados = 0;

            // Verifica se a API do Governo respondeu com sucesso e se há registros
            if (isset($data['success']) && $data['success'] === true && !empty($data['result']['records'])) {
                
                $empresas = $data['result']['records'];
                $recebidos = count($empresas);

                foreach ($empresas as $empresa) {
                    // O Governo às vezes retorna "-" ou vazio nos CNPJs. Pulamos se não tiver.
                    if (empty($empresa['CNPJ'])) {
                        $pulados++;
                        continue;
                    }

                    CadasturEmpresa::updateOrCreate(
                        [
                            'cnpj_cpf' => $empresa['CNPJ']
                        ],
                        [
                            'city_id' => $city->id,
                            'razao_social' => $empresa['Razão Social'] ?? 'NÃO INFORMADA',
                            'nome_fantasia' => $empresa['Nome Fantasia'] ?? null,
                            'categoria' => $empresa['Prestador'] ?? 'Outros',
                            'situacao' => $empresa['Situação'] ?? 'DESCONHECIDO',
                            'telefone' => $empresa['Telefone'] ?? null,
                            'email' => $empresa['E-mail'] ?? null,
                            'bairro' => $empresa['Bairro'] ?? null,
                            'latitude' => $this->limparCoordenada($empresa['Lat'] ?? null),
                            'longitude' => $this->limparCoordenada($empresa['Long'] ?? null),
                        ]
                    );

                    $contador++;
                }
            }

            // Só contagens: os registros trazem telefone e e-mail dos prestadores, que não vão para o log.
            Log::info("CADASTUR {$city->name}: {$recebidos} recebidos, {$contador} gravados, {$pulados} pulados (sem CNPJ)");

            return $contador;

        } catch (QueryException $e) {
            // A mensagem de uma QueryException traz os valores gravados (telefone, e-mail): só o SQL com os "?".
            Log::error("Erro no CADASTUR para {$city->name}", [
                'sql' => $e->getSql(),
                'codigo' => $e->getCode(),
            ]);

            return 0; // Se falhar uma cidade, não quebra o loop inteiro
        } catch (\Exception $e) {
            Log::error("Erro no CADASTUR para {$city->name}: " . $e->getMessage());
            return 0; // Se falhar uma cidade, não quebra o loop inteiro
        }
    }

    /**
     * Helper: O CADASTUR às vezes envia coordenadas com vírgula ou texto inválido.
     * Isso impede erro no banco de dados.
     */
    private function limparCoordenada(?string $coord): ?float
    {
        if (!$coord || trim($coord) === '-' || trim($coord) === '') return null;
        
        $coordStr = str_replace(',', '.', trim($coord));
        return is_numeric($coordStr) ? (float) $coordStr : null;
    }
}
