<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseConfigurationTest extends TestCase
{
    /**
     * Verificar que las pruebas se ejecuten en un
     * entorno independiente de la base de desarrollo.
     */
    public function test_testing_database_is_isolated(): void
    {
        // 1. Verificar que Laravel se encuentre
        // ejecutando en el entorno de pruebas.
        $this->assertTrue(
            app()->environment('testing')
        );

        // 2. Verificar que la conexión predeterminada
        // corresponda al motor SQLite.
        $this->assertSame(
            'sqlite',
            config('database.default')
        );

        // 3. Verificar el motor de la conexión efectiva.
        $this->assertSame(
            'sqlite',
            DB::connection()->getDriverName()
        );

        // 4. Verificar que la base de datos sea temporal
        // y se encuentre almacenada en memoria.
        $this->assertSame(
            ':memory:',
            DB::connection()->getDatabaseName()
        );
    }

    /**
     * Verificar que las migraciones puedan ejecutarse
     * correctamente sobre la base de datos de pruebas.
     */
    public function test_application_migrations_can_be_executed(): void
    {
        // 1. Comprobar nuevamente el entorno antes
        // de ejecutar cualquier migración.
        $this->assertTrue(
            app()->environment('testing')
        );

        $this->assertSame(
            'sqlite',
            DB::connection()->getDriverName()
        );

        $this->assertSame(
            ':memory:',
            DB::connection()->getDatabaseName()
        );

        // 2. Ejecutar las migraciones únicamente
        // sobre nuestra base temporal de pruebas.
        $this->artisan('migrate', [
            '--force' => true,
        ])->assertExitCode(0);

        // 3. Verificar las tablas principales
        // utilizadas por nuestro sistema.
        $tables = [
            'users',
            'persons',
            'roles',
            'role_user',
            'user_sessions',
            'personal_access_tokens',
            'audit_logs',
            'menu_options',
        ];

        // 4. Comprobar individualmente que cada
        // tabla haya sido creada correctamente.
        foreach ($tables as $table) {

            $this->assertTrue(
                Schema::hasTable($table),
                "La tabla {$table} no fue creada."
            );
        }
    }
}
