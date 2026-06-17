<?php

namespace App\Services\API;

use App\Models\City;
use App\Models\Ibge;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class IbgeService
{
   private string $baseUrl = 'https://servicodados.ibge.gov.br/api/v3/agregados';

    /**
     * Agora retorna um array com o resultado
     */
    public function sincronizarDadosRegiao(): array
    {
        $municipios = City::all();
        // dd($municipios->toArray());
        $contador = 0;

        foreach ($municipios as $municipio) {
            Log::info("Sincronizando IBGE para: {$municipio->name}");
            
            // Se processar com sucesso, soma 1 no contador
            if ($this->processarMunicipio($municipio)) {
                $contador++;
            }
        }

        return [
            'total_processados' => $contador
        ];
    }

    private function processarMunicipio(City $municipio): bool
    {
        $idIbge = $municipio->codigo_ibge;

        try {
            $dadosDemograficos = $this->fetchDemografico($idIbge);
            $dadosPib = $this->fetchPib($idIbge);
            $dadosCempre = $this->fetchCempre($idIbge);

            $anoReferencia = $dadosDemograficos['ano'] ?? date('Y') - 1;

            Ibge::updateOrCreate(
                [
                    'city_id' => $municipio->id,
                    'ano_referencia' => $anoReferencia,
                ],
                [
                    'populacao_total' => $dadosDemograficos['valor'] ?? null,
                    'pib_total' => $dadosPib['pib_total'] ?? null,
                    'vab_servicos' => $dadosPib['vab_servicos'] ?? null,
                    'empresas_turismo_ativas' => $dadosCempre['empresas'] ?? null,
                    'pessoal_ocupado_turismo' => $dadosCempre['pessoal'] ?? null,
                ]
            );

            return true;

        } catch (\Exception $e) {
            Log::error("Erro no IBGE para {$municipio->name}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Funcionalidade: Puxar População
     */
    private function fetchDemografico(string $idIbge): array
    {
        $endpoint = "{$this->baseUrl}/4714/periodos/-1/variaveis/93?localidades=N6[{$idIbge}]";
        $response = Http::timeout(15)->get($endpoint);

        return $this->extrairValorEAno($response->json(), '93');
    }

    /**
     * Funcionalidade: Puxar PIB e VAB de Serviços
     */
  private function fetchPib(string $idIbge): array
    {
        // Mudamos de -1 para -2 para garantir que pegamos um ano com o VAB já publicado pelo IBGE
        $endpoint = "{$this->baseUrl}/5938/periodos/-2/variaveis/all?localidades=N6[{$idIbge}]";
        $response = Http::timeout(15)->get($endpoint);
        $data = $response->json();

        return [
            'pib_total' => $this->extrairValorEAno($data, '37')['valor'] ?? null,
            // ID atualizado para 6575
            'vab_servicos' => $this->extrairValorEAno($data, '6575')['valor'] ?? null, 
        ];
    }

    /**
     * Funcionalidade: Puxar CEMPRE (Empresas e Empregos)
     */
    private function fetchCempre(string $idIbge): array
    {
        // A tabela 9582 traz o número de empresas
        $endpoint = "{$this->baseUrl}/9582/periodos/-1/variaveis/all?localidades=N6[{$idIbge}]";
        $response = Http::timeout(15)->get($endpoint);
        $data = $response->json();

        return [
            // ID atualizado para 2585
            'empresas' => $this->extrairValorEAno($data, '2585')['valor'] ?? null,
            
            // Como a tabela 9582 não tem pessoal ocupado, deixamos null por enquanto
            'pessoal' => null, 
        ];
    }

    /**
     * Helper: Navega pelo JSON caótico do IBGE para encontrar o número exato e o ano
     */
    private function extrairValorEAno(?array $jsonResponsavel, string $idVariavel): array
    {
        if (empty($jsonResponsavel)) {
            return [];
        }

        // Filtra o array principal para achar o bloco da variável correta
        $blocoVariavel = collect($jsonResponsavel)->firstWhere('id', $idVariavel);

        if (!$blocoVariavel || empty($blocoVariavel['resultados'][0]['series'][0]['serie'])) {
            return [];
        }

        // A série vem no formato {"2022": "271633"}
        $serie = $blocoVariavel['resultados'][0]['series'][0]['serie'];
        $ano = array_key_first($serie);
        $valor = $serie[$ano];

        // O IBGE retorna "-" ou "..." quando o dado é omitido por sigilo estatístico
        if (!is_numeric($valor)) {
            return [];
        }

        return [
            'ano' => (int) $ano,
            'valor' => (float) $valor,
        ];
    }
}
