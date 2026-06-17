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
        Schema::create('cadasturs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained('cities')->cascadeOnDelete();

            $table->string('cnpj_cpf')->unique();
            $table->string('razao_social');
            $table->string('nome_fantasia')->nullable();

            // Classificação no Turismo
            $table->string('categoria'); // Ex: 'Agência de Turismo', 'Meio de Hospedagem'
            $table->string('situacao'); // Ex: 'REGULAR', 'VENCIDO' - Esta coluna será atualizada mensalmente

            // Contato e Localização
            $table->string('telefone')->nullable();
            $table->string('email')->nullable();
            $table->string('bairro')->nullable();

            // Para plotar no mapa do painel
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cadasturs');
    }
};
