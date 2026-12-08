<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('role_user', function (Blueprint $table) {

            // Usuario asociado.
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // Rol asignado.
            $table->foreignId('role_id')
                ->constrained('roles')
                ->cascadeOnDelete();

            // Impide asignar el mismo rol dos veces.
            $table->primary(['user_id', 'role_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('role_user');
    }
};
