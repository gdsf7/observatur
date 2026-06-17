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
        Schema::create('cageds', function (Blueprint $table) {
           $table->id();
            $table->foreignId('city_id')->constrained('cities')->cascadeOnDelete();
            // O controle de tempo do dado (Ano e Mês)
            $table->string('competencia', 6); // Ex: '202310' para Outubro de 2023

            // O setor específico do turismo
            $table->string('cnae_codigo'); // Ex: '55108' (Hotéis)

            // A movimentação
            $table->integer('admissoes')->default(0);
            $table->integer('desligamentos')->default(0);
            $table->integer('saldo')->default(0);
            $table->integer('estoque')->default(0); // Total de empregados formais naquele mês

            $table->timestamps();

            // Impede que o script duplique os dados de um mesmo setor, na mesma cidade, no mesmo mês
            $table->unique(['city_id', 'competencia', 'cnae_codigo']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cageds');
    }
};
