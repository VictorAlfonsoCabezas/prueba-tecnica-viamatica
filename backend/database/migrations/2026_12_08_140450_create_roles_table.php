<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {

            // Identificador del rol.
            $table->id();

            // Nombre único del rol.
            $table->string('name', 50)->unique();

            // Descripción de sus responsabilidades.
            $table->string('description', 255)->nullable();

            // Estado del rol.
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
