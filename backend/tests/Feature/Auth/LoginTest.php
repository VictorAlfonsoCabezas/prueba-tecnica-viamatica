<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginTest extends TestCase
{
    // Preparar y aislar la base de datos de pruebas.
    use RefreshDatabase;

    /**
     * Verificar que un usuario pueda iniciar sesión
     * mediante su correo electrónico.
     */
    public function test_user_can_login_with_email(): void
    {
        // 1. Crear un usuario habilitado.
        $user = User::factory()->create();

        // 2. Enviar las credenciales al endpoint de login.
        $response = $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // 3. Verificar que el inicio de sesión sea exitoso.
        $response->assertOk();

        // 4. Verificar el mensaje de respuesta.
        $response->assertJsonPath(
            'message',
            'Inicio de sesión exitoso.'
        );

        // 5. Verificar que se retornen los datos de la sesión.
        $response->assertJsonStructure([
            'message',
            'data',
        ]);

        // 6. Verificar que exista una sesión registrada.
        $this->assertDatabaseHas('user_sessions', [

            'user_id' => $user->id,

            'active_user_id' => $user->id,

            'logout_at' => null,

            'revoked_at' => null,

        ]);

        // 7. Verificar la creación del token de Sanctum.
        $this->assertDatabaseHas('personal_access_tokens', [

            'tokenable_id' => $user->id,

            'tokenable_type' => User::class,

        ]);
    }

    /**
     * Verificar que un usuario pueda iniciar sesión
     * mediante su nombre de usuario.
     */
    public function test_user_can_login_with_username(): void
    {
        // Crear un usuario de prueba.
        $user = User::factory()->create();

        // Iniciar sesión mediante el username.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar la respuesta HTTP.
        $response->assertOk();

        // Verificar que exista una sesión activa.
        $this->assertDatabaseHas('user_sessions', [

            'user_id' => $user->id,

            'active_user_id' => $user->id,

        ]);
    }

    /**
     * Verificar que una contraseña incorrecta
     * no permita iniciar sesión.
     */
    public function test_login_rejects_invalid_password(): void
    {
        // Crear un usuario habilitado.
        $user = User::factory()->create();

        // Enviar una contraseña incorrecta.
        $response = $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => 'Incorrecta@2026',

        ]);

        // Verificar que se rechace la autenticación.
        $response->assertUnauthorized();

        // Verificar el mensaje genérico de seguridad.
        $response->assertJsonPath(
            'message',
            'Credenciales incorrectas.'
        );

        // Actualizar los datos del usuario desde la base.
        $user->refresh();

        // Verificar el incremento de intentos fallidos.
        $this->assertSame(1, $user->failed_attempts);

        // La cuenta todavía debe permanecer habilitada.
        $this->assertTrue($user->isActive());

        // No deben generarse sesiones ni tokens.
        $this->assertDatabaseCount('user_sessions', 0);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar que un usuario inexistente
     * no pueda iniciar sesión.
     */
    public function test_login_rejects_unknown_user(): void
    {
        // Enviar credenciales de un usuario inexistente.
        $response = $this->postJson('/api/login', [

            'login' => 'Inexistente2026',

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar que se rechace la autenticación.
        $response->assertUnauthorized();

        // Utilizar el mismo mensaje de credenciales
        // incorrectas para evitar revelar cuentas existentes.
        $response->assertJsonPath(
            'message',
            'Credenciales incorrectas.'
        );

        // Verificar que no se generen sesiones.
        $this->assertDatabaseCount('user_sessions', 0);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar la obligatoriedad de las credenciales.
     */
    public function test_login_requires_credentials(): void
    {
        // Enviar una petición sin credenciales.
        $response = $this->postJson('/api/login', []);

        // Verificar el código HTTP de validación.
        $response->assertUnprocessable();

        // Verificar los campos rechazados por LoginRequest.
        $response->assertJsonValidationErrors([
            'login',
            'password',
        ]);
    }

    /**
     * Verificar que un inicio de sesión exitoso
     * reinicie el contador de intentos fallidos.
     */
    public function test_successful_login_resets_failed_attempts(): void
    {
        // Crear un usuario con dos intentos fallidos.
        $user = User::factory()
            ->withFailedAttempts(2)
            ->create();

        // Iniciar sesión con las credenciales correctas.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar el inicio de sesión.
        $response->assertOk();

        // Recuperar los datos actualizados.
        $user->refresh();

        // Verificar el reinicio del contador.
        $this->assertSame(0, $user->failed_attempts);

        $this->assertNull($user->locked_at);

        $this->assertTrue($user->isActive());
    }

    /**
     * Verificar el registro del último inicio de sesión.
     */
    public function test_successful_login_updates_last_login(): void
    {
        // Crear un usuario que nunca ha iniciado sesión.
        $user = User::factory()->create();

        $this->assertNull($user->last_login_at);

        // Iniciar sesión.
        $response = $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        $response->assertOk();

        // Recuperar la información actualizada.
        $user->refresh();

        // Verificar que se registre la fecha del acceso.
        $this->assertNotNull($user->last_login_at);
    }

    /**
     * Verificar que la respuesta de autenticación
     * no exponga información sensible del usuario.
     */
    public function test_login_does_not_expose_sensitive_fields(): void
    {
        // Crear un usuario de prueba.
        $user = User::factory()->create();

        // Iniciar sesión correctamente.
        $response = $this->postJson('/api/login', [

            'login' => $user->email,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        $response->assertOk();

        // Verificar que exista el usuario en la respuesta.
        $response->assertJsonPath(
            'data.user.id',
            $user->id
        );

        // Verificar que no se exponga la contraseña.
        $response->assertJsonMissingPath(
            'data.user.password'
        );

        // Verificar que no se exponga el remember token.
        $response->assertJsonMissingPath(
            'data.user.remember_token'
        );

        // Verificar que tampoco se incluya el hash
        // de la contraseña en el contenido de la respuesta.
        $this->assertStringNotContainsString(
            $user->password,
            $response->getContent()
        );
    }

    /**
     * Verificar que el endpoint de autenticación
     * limite la cantidad de peticiones permitidas.
     */
    public function test_login_is_rate_limited(): void
    {
        // Ejecutar las diez peticiones permitidas
        // por el middleware throttle:10,1.
        for ($attempt = 1; $attempt <= 10; $attempt++) {

            $this->postJson('/api/login', [

                'login' => 'Inexistente2026',

                'password' => UserFactory::DEFAULT_PASSWORD,

            ])->assertUnauthorized();
        }

        // Ejecutar una petición adicional.
        $response = $this->postJson('/api/login', [

            'login' => 'Inexistente2026',

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar que el middleware rechace la petición.
        $response->assertStatus(429);
    }
}
