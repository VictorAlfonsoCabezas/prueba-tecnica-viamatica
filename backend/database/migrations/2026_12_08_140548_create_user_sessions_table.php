<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_sessions', function (Blueprint $table) {

            $table->id();

            // Usuario propietario de la sesión.
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            // Token de autenticación de Sanctum.
            $table->foreignId('personal_access_token_id')
                ->nullable()
                ->unique()
                ->constrained('personal_access_tokens')
                ->nullOnDelete();

            // Solo puede existir una sesión reservada por usuario.
            // Las sesiones cerradas tendrán este campo en NULL.
            $table->foreignId('active_user_id')
                ->nullable()
                ->unique()
                ->constrained('users')
                ->restrictOnDelete();

            // Información del dispositivo.
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();

            // Fecha de inicio.
            $table->timestamp('login_at');

            // Fecha de cierre.
            $table->timestamp('logout_at')->nullable();

            // Fecha de expiración.
            $table->timestamp('expires_at');

            // Fecha de revocación.
            $table->timestamp('revoked_at')->nullable();

            // Motivo de finalización.
            $table->string('end_reason', 50)->nullable();

            $table->timestamps();

            // Índices para historial y consultas de expiración.
            $table->index(['user_id', 'login_at']);
            $table->index('expires_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_sessions');
    }
};
