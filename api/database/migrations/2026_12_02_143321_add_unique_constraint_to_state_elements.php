<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('state_elements', function (Blueprint $table) {
            $table->unique(
                ['athlete_id', 'variation_id'],
                'state_elements_athlete_variation_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('state_elements', function (Blueprint $table) {
            $table->dropUnique('state_elements_athlete_variation_unique');
        });
    }
};
