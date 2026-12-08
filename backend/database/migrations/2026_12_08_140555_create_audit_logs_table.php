<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {

            $table->id();

            // Usuario que ejecutó la acción.
            // Puede ser NULL si el usuario no existe.
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Usuario afectado por una acción administrativa.
            $table->foreignId('target_user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Tipo de evento registrado.
            $table->string('event', 50);

            // Resultado del evento.
            $table->string('result', 20);

            // Descripción del evento.
            $table->string('description', 255)->nullable();

            // Información de conexión.
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();

            // Información adicional no confidencial.
            $table->json('metadata')->nullable();

            $table->timestamps();

            // Índices para reportes y dashboard.
            $table->index(['event', 'created_at']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
