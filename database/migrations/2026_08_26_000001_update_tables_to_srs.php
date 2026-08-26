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
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('city_id')->nullable()->constrained()->nullOnDelete();
        });

        Schema::table('spots', function (Blueprint $table) {
            $table->string('external_link')->nullable();
        });

        Schema::table('publications', function (Blueprint $table) {
            $table->string('cover_image')->nullable();
            $table->string('authors')->nullable();
            $table->text('metadata')->nullable();
            $table->foreignId('city_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('is_featured')->default(false);
            $table->text('description')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['city_id']);
            $table->dropColumn('city_id');
        });

        Schema::table('spots', function (Blueprint $table) {
            $table->dropColumn('external_link');
        });

        Schema::table('publications', function (Blueprint $table) {
            $table->dropForeign(['city_id']);
            $table->dropColumn(['cover_image', 'authors', 'metadata', 'city_id', 'is_featured']);
            $table->string('description')->change();
        });
    }
};
