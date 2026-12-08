<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountLockTest extends TestCase
{
    // Aislar los datos utilizados durante las pruebas.
    use RefreshDatabase;

    /**
     * Verificar que una cuenta permanezca habilitada
     * mientras no alcance el límite de intentos fallidos.
     */
    public function test_account_remains_active_before_attempt_limit(): void
    {
        // Establecer el límite de intentos para la prueba.
        config(['security.max_failed_attempts' => 3]);

        // Crear un usuario habilitado.
        $user = User::factory()->create();

        // Ejecutar dos intentos incorrectos.
        for ($attempt = 1; $attempt <= 2; $attempt++) {

            $this->postJson('/api/login', [

                'login' => $user->username,

                'password' => 'Incorrecta@2026',

            ])->assertUnauthorized();

            // Recuperar el estado actualizado.
            $user->refresh();

            // Verificar el incremento del contador.
            $this->assertSame(
                $attempt,
                $user->failed_attempts
            );

            // Verificar que la cuenta siga habilitada.
            $this->assertTrue($user->isActive());

            $this->assertNull($user->locked_at);
        }
    }

    /**
     * Verificar el bloqueo automático de la cuenta
     * después de tres intentos fallidos consecutivos.
     */
    public function test_account_is_locked_after_three_failed_attempts(): void
    {
        // Configurar el límite de intentos.
        config(['security.max_failed_attempts' => 3]);

        // Crear un usuario habilitado.
        $user = User::factory()->create();

        // Ejecutar tres intentos de autenticación incorrectos.
        for ($attempt = 1; $attempt <= 3; $attempt++) {

            $this->postJson('/api/login', [

                'login' => $user->username,

                'password' => 'Incorrecta@2026',

            ])->assertUnauthorized();
        }

        // Recuperar el estado actualizado de la cuenta.
        $user->refresh();

        // Verificar que se alcance el límite de intentos.
        $this->assertSame(3, $user->failed_attempts);

        // Verificar el bloqueo administrativo.
        $this->assertSame(
            User::STATUS_LOCKED,
            $user->status
        );

        // Verificar el registro de la fecha de bloqueo.
        $this->assertNotNull($user->locked_at);

        $this->assertTrue($user->isLocked());

        $this->assertFalse($user->isActive());

        // Verificar la persistencia del estado.
        $this->assertDatabaseHas('users', [

            'id' => $user->id,

            'status' => User::STATUS_LOCKED,

            'failed_attempts' => 3,

        ]);

        // Verificar que no se hayan generado tokens.
        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar que una cuenta bloqueada no pueda
     * iniciar sesión aunque la contraseña sea correcta.
     */
    public function test_locked_account_cannot_login(): void
    {
        // Crear una cuenta previamente bloqueada.
        $user = User::factory()
            ->locked()
            ->create();

        // Intentar iniciar sesión con la contraseña correcta.
        $response = $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar que se prohíba el acceso.
        $response->assertForbidden();

        // Verificar que la cuenta continúe bloqueada.
        $user->refresh();

        $this->assertTrue($user->isLocked());

        // Verificar que no se genere una sesión.
        $this->assertDatabaseCount('user_sessions', 0);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar que una cuenta inactiva no pueda
     * iniciar sesión aunque las credenciales sean válidas.
     */
    public function test_inactive_account_cannot_login(): void
    {
        // Crear una cuenta administrativamente inactiva.
        $user = User::factory()
            ->inactive()
            ->create();

        // Intentar iniciar sesión.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar que se prohíba el acceso.
        $response->assertForbidden();

        // Recuperar el estado de la cuenta.
        $user->refresh();

        // Verificar que la cuenta permanezca inactiva.
        $this->assertSame(
            User::STATUS_INACTIVE,
            $user->status
        );

        // Verificar que no se genere una sesión.
        $this->assertDatabaseCount('user_sessions', 0);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar que el bloqueo automático respete
     * el límite de intentos configurado en el sistema.
     */
    public function test_account_lock_respects_configured_limit(): void
    {
        // Cambiar temporalmente el límite a dos intentos.
        config(['security.max_failed_attempts' => 2]);

        // Crear un usuario habilitado.
        $user = User::factory()->create();

        // Ejecutar el primer intento incorrecto.
        $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => 'Incorrecta@2026',

        ])->assertUnauthorized();

        // Verificar que la cuenta siga habilitada.
        $user->refresh();

        $this->assertTrue($user->isActive());

        $this->assertSame(1, $user->failed_attempts);

        // Ejecutar el segundo intento incorrecto.
        $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => 'Incorrecta@2026',

        ])->assertUnauthorized();

        // Recuperar el estado actualizado.
        $user->refresh();

        // Verificar que se respete el nuevo límite.
        $this->assertTrue($user->isLocked());

        $this->assertSame(2, $user->failed_attempts);

        $this->assertNotNull($user->locked_at);
    }
}
