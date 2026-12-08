<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menu_options', function (Blueprint $table) {

            $table->id();

            // Identificador interno de la opción.
            $table->string('code', 50)->unique();

            // Nombre que se mostrará en React.
            $table->string('name', 100);

            // Ruta de navegación del frontend.
            $table->string('path', 150);

            // Icono que se mostrará en el menú.
            $table->string('icon', 50)->nullable();

            // Orden de presentación.
            $table->unsignedInteger('sort_order')->default(0);

            // Estado de la opción.
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_options');
    }
};
