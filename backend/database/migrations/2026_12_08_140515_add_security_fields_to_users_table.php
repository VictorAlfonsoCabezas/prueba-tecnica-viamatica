<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {

            // Relación uno a uno con la tabla persons.
            $table->foreignId('person_id')
                ->unique()
                ->constrained('persons')
                ->restrictOnDelete();

            // Nombre de usuario único.
            $table->string('username', 20)->unique();

            // Estado administrativo de la cuenta.
            $table->string('status', 20)->default('ACTIVE');

            // Contador de intentos fallidos consecutivos.
            $table->unsignedTinyInteger('failed_attempts')
                ->default(0);

            // Fecha y hora del bloqueo de la cuenta.
            $table->timestamp('locked_at')->nullable();

            // Fecha del último inicio de sesión exitoso.
            $table->timestamp('last_login_at')->nullable();

            // Eliminación lógica.
            $table->softDeletes();

            // Índice para consultas por estado.
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {

            // Eliminar primero las restricciones e índices.
            $table->dropForeign(['person_id']);
            $table->dropUnique(['person_id']);
            $table->dropUnique(['username']);
            $table->dropIndex(['status']);

            // Eliminar los campos agregados.
            $table->dropColumn([
                'person_id',
                'username',
                'status',
                'failed_attempts',
                'locked_at',
                'last_login_at',
                'deleted_at',
            ]);
        });
    }
};
