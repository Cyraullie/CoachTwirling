<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('group_elements', function (Blueprint $table) {
            $table->id();
            $table->string('name');
        });

        Schema::create('levels', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->foreignId('group_element_id')
                ->constrained('group_elements');
        });

        Schema::create('elements', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->foreignId('level_id')
                ->constrained('levels');
            $table->text('link')->nullable();
        });

        Schema::create('group_athletes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
        });

        Schema::create('athletes', function (Blueprint $table) {
            $table->id();
            $table->string('firstname');
            $table->foreignId('group_athlete_id1')
                ->nullable()
                ->constrained('group_athletes');
            $table->foreignId('group_athlete_id2')
                ->nullable()
                ->constrained('group_athletes');
        });

        Schema::create('variations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->foreignId('element_id')
                ->constrained('elements');
        });

        Schema::create('state_elements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('athlete_id')
                ->constrained('athletes');
            $table->foreignId('variation_id')
                ->constrained('variations');
            $table->enum('state', ['PC', 'C', 'R', 'V'])
                ->default('PC');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('state_elements');
        Schema::dropIfExists('variations');
        Schema::dropIfExists('athletes');
        Schema::dropIfExists('group_athletes');
        Schema::dropIfExists('elements');
        Schema::dropIfExists('levels');
        Schema::dropIfExists('group_elements');
    }
};
