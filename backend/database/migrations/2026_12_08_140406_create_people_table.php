<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Crear la tabla de personas.
     */
    public function up(): void
    {
        Schema::create('persons', function (Blueprint $table) {

            // Identificador único de la persona.
            $table->id();

            // Nombres de la persona.
            $table->string('first_name', 60);
            $table->string('second_name', 60)->nullable();

            // Apellidos de la persona.
            $table->string('first_last_name', 60);
            $table->string('second_last_name', 60)->nullable();

            // Identificación única de 10 caracteres.
            $table->string('identification', 10)->unique();

            // Fecha de nacimiento.
            $table->date('birth_date')->nullable();

            // Fecha de creación y actualización.
            $table->timestamps();

            // Eliminación lógica del registro.
            $table->softDeletes();
        });
    }

    /**
     * Revertir la migración.
     */
    public function down(): void
    {
        Schema::dropIfExists('persons');
    }
};
