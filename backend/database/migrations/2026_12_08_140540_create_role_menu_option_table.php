<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('role_menu_option', function (Blueprint $table) {

            // Rol autorizado.
            $table->foreignId('role_id')
                ->constrained('roles')
                ->cascadeOnDelete();

            // Opción de menú autorizada.
            $table->foreignId('menu_option_id')
                ->constrained('menu_options')
                ->cascadeOnDelete();

            // Evita permisos de menú duplicados.
            $table->primary([
                'role_id',
                'menu_option_id'
            ]);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('role_menu_option');
    }
};
