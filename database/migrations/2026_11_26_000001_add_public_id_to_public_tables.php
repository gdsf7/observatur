<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Gives every table whose rows reach a URL or an Inertia prop a `public_id` (UUID v7), the only
 * record identifier that leaves the server (`HasPublicId`). The column is added nullable, every
 * existing row gets its own UUID, and only then it becomes not null and unique.
 */
return new class extends Migration
{
    /**
     * @var list<string>
     */
    private array $tables = [
        'cities',
        'spots',
        'operators',
        'publications',
        'events',
        'users',
        'ibges',
        'cageds',
    ];

    public function up(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->uuid('public_id')->nullable()->after('id');
            });

            DB::table($table)->whereNull('public_id')->orderBy('id')->chunkById(500, function ($rows) use ($table) {
                foreach ($rows as $row) {
                    DB::table($table)->where('id', $row->id)->update(['public_id' => (string) Str::uuid7()]);
                }
            });

            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->uuid('public_id')->nullable(false)->change();
                $blueprint->unique('public_id');
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $blueprint) use ($table) {
                $blueprint->dropUnique($table.'_public_id_unique');
                $blueprint->dropColumn('public_id');
            });
        }
    }
};
