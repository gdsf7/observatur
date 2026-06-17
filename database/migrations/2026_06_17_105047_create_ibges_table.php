<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ibges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained('cities')->cascadeOnDelete();

            // O controle de tempo do dado
            $table->year('ano_referencia');

            // Demografia (Censo/Estimativa)
            $table->integer('populacao_total')->nullable();

            // Economia (PIB Municipal)
            $table->decimal('pib_total', 15, 2)->nullable(); // Valor em Reais
            $table->decimal('vab_servicos', 15, 2)->nullable();

            // Estrutura Empresarial (CEMPRE)
            $table->integer('empresas_turismo_ativas')->nullable();
            $table->integer('pessoal_ocupado_turismo')->nullable();
            $table->timestamps();
            $table->unique(['city_id', 'ano_referencia']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ibges');
    }
};
