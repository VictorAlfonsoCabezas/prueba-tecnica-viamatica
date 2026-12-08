<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\UserSession;
use App\Services\SessionService;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class ActiveSessionTest extends TestCase
{
    // Preparar y aislar la base de datos de pruebas.
    use RefreshDatabase;

    /**
     * Iniciar sesión mediante el endpoint real
     * y retornar los datos de autenticación.
     *
     * Este método evita duplicar código en las pruebas.
     */
    private function loginUser(User $user): array
    {
        // Reiniciar los guards para simular una nueva
        // petición HTTP independiente.
        $this->app['auth']->forgetGuards();

        // Enviar las credenciales del usuario.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar que el inicio de sesión sea exitoso.
        $response->assertOk();

        // Verificar la estructura de autenticación.
        $response->assertJsonStructure([
            'message',
            'data' => [
                'token',
                'token_type',
                'expires_at',
                'session_id',
                'user',
            ],
        ]);

        // Retornar los datos generados por el servicio.
        return $response->json('data');
    }

    /**
     * Consultar un endpoint protegido mediante
     * un token real de Laravel Sanctum.
     */
    private function requestAuthenticatedUser(string $token)
    {
        // Evitar reutilizar el usuario autenticado
        // de una petición anterior.
        $this->app['auth']->forgetGuards();

        // Enviar el token mediante el encabezado HTTP.
        return $this->getJson('/api/me', [
            'Authorization' => 'Bearer ' . $token,
        ]);
    }

    /**
     * Verificar que el inicio de sesión genere
     * una sesión activa asociada al usuario.
     */
    public function test_login_creates_active_session(): void
    {
        // Crear un usuario de prueba.
        $user = User::factory()->create();

        // Iniciar sesión.
        $data = $this->loginUser($user);

        // Recuperar la sesión registrada.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        // Verificar el propietario de la sesión.
        $this->assertEquals(
            $user->id,
            $session->user_id
        );

        // Verificar la reserva de sesión activa.
        $this->assertEquals(
            $user->id,
            $session->active_user_id
        );

        // Verificar la vigencia de la sesión.
        $this->assertTrue($session->isActive());

        $this->assertNotNull($session->login_at);

        $this->assertNull($session->logout_at);

        $this->assertNull($session->revoked_at);

        // Verificar que el token exista.
        $this->assertNotNull($session->token);

        // Verificar el tipo de autenticación.
        $this->assertSame(
            'Bearer',
            $data['token_type']
        );

        // Verificar que solamente exista una sesión.
        $this->assertDatabaseCount('user_sessions', 1);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            1
        );
    }

    /**
     * Verificar que un usuario no pueda mantener
     * dos sesiones activas simultáneamente.
     */
    public function test_user_cannot_have_two_active_sessions(): void
    {
        // Crear un usuario.
        $user = User::factory()->create();

        // Generar la primera sesión.
        $firstLogin = $this->loginUser($user);

        // Simular una nueva petición independiente.
        $this->app['auth']->forgetGuards();

        // Intentar iniciar sesión nuevamente.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar el conflicto de sesión.
        $response->assertStatus(409);

        $response->assertJsonPath(
            'message',
            'El usuario ya tiene una sesión activa.'
        );

        // Verificar que no se creen sesiones adicionales.
        $this->assertDatabaseCount('user_sessions', 1);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            1
        );

        // La sesión original debe continuar activa.
        $session = UserSession::findOrFail(
            $firstLogin['session_id']
        );

        $this->assertTrue($session->isActive());

        // El primer token debe continuar funcionando.
        $this->requestAuthenticatedUser(
            $firstLogin['token']
        )->assertOk();
    }

    /**
     * Verificar que usuarios diferentes puedan
     * mantener sus propias sesiones activas.
     */
    public function test_different_users_have_independent_sessions(): void
    {
        // Crear dos usuarios independientes.
        $firstUser = User::factory()->create();

        $secondUser = User::factory()->create();

        // Iniciar sesión con ambos usuarios.
        $firstLogin = $this->loginUser($firstUser);

        $secondLogin = $this->loginUser($secondUser);

        // Verificar que los tokens sean diferentes.
        $this->assertNotSame(
            $firstLogin['token'],
            $secondLogin['token']
        );

        // Verificar que las sesiones sean diferentes.
        $this->assertNotEquals(
            $firstLogin['session_id'],
            $secondLogin['session_id']
        );

        // Verificar la existencia de ambas sesiones.
        $this->assertDatabaseCount('user_sessions', 2);

        $this->assertDatabaseCount(
            'personal_access_tokens',
            2
        );

        // Verificar que cada token corresponda
        // exclusivamente a su propietario.
        $this->requestAuthenticatedUser(
            $firstLogin['token']
        )->assertOk()->assertJsonPath(
            'data.id',
            $firstUser->id
        );

        $this->requestAuthenticatedUser(
            $secondLogin['token']
        )->assertOk()->assertJsonPath(
            'data.id',
            $secondUser->id
        );
    }

    /**
     * Verificar que un endpoint protegido
     * rechace peticiones sin autenticación.
     */
    public function test_protected_endpoint_requires_token(): void
    {
        // Consultar el endpoint sin enviar un token.
        $response = $this->getJson('/api/me');

        // Verificar el rechazo de autenticación.
        $response->assertUnauthorized();
    }

    /**
     * Verificar que un token inexistente
     * no permita acceder a la API.
     */
    public function test_invalid_token_is_rejected(): void
    {
        // Enviar un token que no existe.
        $response = $this->requestAuthenticatedUser(
            'token-invalido-de-prueba'
        );

        // Verificar que Sanctum rechace el acceso.
        $response->assertUnauthorized();
    }

    /**
     * Verificar que un token válido permita
     * consultar los datos del usuario autenticado.
     */
    public function test_valid_token_returns_authenticated_user(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Consultar la información del usuario.
        $response = $this->requestAuthenticatedUser(
            $data['token']
        );

        // Verificar el acceso exitoso.
        $response->assertOk();

        // Verificar los datos del usuario autenticado.
        $response->assertJsonPath(
            'data.id',
            $user->id
        );

        $response->assertJsonPath(
            'data.username',
            $user->username
        );

        $response->assertJsonPath(
            'data.email',
            $user->email
        );

        // Verificar que se incluyan los datos personales
        // y los roles asociados.
        $response->assertJsonStructure([
            'data' => [
                'id',
                'username',
                'email',
                'status',
                'person',
                'roles',
            ],
        ]);

        // Verificar que no se expongan datos sensibles.
        $response->assertJsonMissingPath(
            'data.password'
        );

        $response->assertJsonMissingPath(
            'data.remember_token'
        );
    }

    /**
     * Verificar que una sesión expirada
     * no permita acceder a los endpoints protegidos.
     */
    public function test_expired_session_is_rejected(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Recuperar la sesión.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        // Expirar únicamente la sesión.
        // El token permanece vigente para comprobar
        // específicamente nuestro middleware.
        $session->update([
            'expires_at' => now()->subMinute(),
        ]);

        // Intentar acceder con el token original.
        $response = $this->requestAuthenticatedUser(
            $data['token']
        );

        // Verificar que se rechace la sesión.
        $response->assertUnauthorized();

        $response->assertJsonPath(
            'message',
            'La sesión ha expirado o no es válida.'
        );

        // Verificar el estado de la sesión.
        $this->assertFalse(
            $session->fresh()->isActive()
        );
    }

    /**
     * Verificar que Sanctum rechace un token expirado
     * aunque la sesión todavía se encuentre vigente.
     */
    public function test_expired_token_is_rejected(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Recuperar el token persistido.
        $token = PersonalAccessToken::findToken(
            $data['token']
        );

        $this->assertNotNull($token);

        // Establecer una fecha de expiración anterior.
        $token->update([
            'expires_at' => now()->subMinute(),
        ]);

        // Intentar acceder mediante el token expirado.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertUnauthorized();
    }

    /**
     * Verificar que la revocación de sesiones
     * invalide inmediatamente los tokens.
     */
    public function test_revoked_session_cannot_access_api(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Recuperar la sesión original.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        $tokenId = $session->personal_access_token_id;

        // Ejecutar el servicio real de revocación.
        app(SessionService::class)->revokeAll($user);

        // Recuperar el estado actualizado.
        $session->refresh();

        // Verificar que la sesión haya finalizado.
        $this->assertNull($session->active_user_id);

        $this->assertNull(
            $session->personal_access_token_id
        );

        $this->assertNotNull($session->logout_at);

        $this->assertNotNull($session->revoked_at);

        $this->assertSame(
            'REVOKED',
            $session->end_reason
        );

        // Verificar la eliminación del token.
        $this->assertDatabaseMissing(
            'personal_access_tokens',
            ['id' => $tokenId]
        );

        // Verificar que el token original sea rechazado.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertUnauthorized();
    }

    /**
     * Verificar que un token válido de Sanctum
     * sin una sesión registrada no permita el acceso.
     */
    public function test_token_without_session_is_rejected(): void
    {
        // Crear un usuario habilitado.
        $user = User::factory()->create();

        // Generar directamente un token de Sanctum,
        // sin utilizar nuestro SessionService.
        $token = $user->createToken(
            'orphan-token',
            ['*'],
            now()->addHour()
        )->plainTextToken;

        // Verificar que no exista una sesión registrada.
        $this->assertDatabaseCount('user_sessions', 0);

        // Intentar acceder con el token generado.
        $response = $this->requestAuthenticatedUser(
            $token
        );

        // Nuestro middleware debe rechazarlo.
        $response->assertUnauthorized();

        $response->assertJsonPath(
            'message',
            'La sesión ha expirado o no es válida.'
        );
    }

    /**
     * Verificar que un token diferente al asociado
     * a la sesión activa no permita acceder.
     */
    public function test_token_must_match_active_session(): void
    {
        // Crear un usuario con una sesión válida.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Generar otro token para el mismo usuario.
        $anotherToken = $user->createToken(
            'additional-token',
            ['*'],
            now()->addHour()
        )->plainTextToken;

        // Intentar acceder mediante el segundo token.
        $response = $this->requestAuthenticatedUser(
            $anotherToken
        );

        // Verificar que el token no asociado sea rechazado.
        $response->assertUnauthorized();

        $response->assertJsonPath(
            'message',
            'El token no corresponde a la sesión activa.'
        );

        // Verificar que el token original siga funcionando.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertOk();
    }

    /**
     * Verificar que una cuenta deshabilitada
     * durante una sesión pierda el acceso.
     */
    public function test_inactive_user_cannot_use_active_session(): void
    {
        // 1. Crear un usuario habilitado.
        $user = User::factory()->create();

        // Verificar que inicialmente esté activo.
        $this->assertTrue($user->isActive());

        // 2. Iniciar sesión mediante el endpoint real.
        $data = $this->loginUser($user);

        // 3. Cambiar directamente el estado de la cuenta.
        // Evitar las restricciones de asignación masiva.
        $user->status = User::STATUS_INACTIVE;

        // Guardar el cambio en la base de datos.
        $user->save();

        // 4. Recuperar los datos actualizados.
        $user->refresh();

        // Verificar que el estado se haya guardado.
        $this->assertSame(
            User::STATUS_INACTIVE,
            $user->status
        );

        // Verificar la persistencia en la base de datos.
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'status' => User::STATUS_INACTIVE,
        ]);

        // Verificar que la cuenta ya no esté activa.
        $this->assertFalse($user->isActive());

        // 5. Intentar acceder con el token existente.
        $response = $this->requestAuthenticatedUser(
            $data['token']
        );

        // 6. Verificar que se prohíba el acceso.
        $response->assertForbidden();

        // Verificar el mensaje del middleware.
        $response->assertJsonPath(
            'message',
            'La cuenta no se encuentra habilitada.'
        );
    }

    /**
     * Verificar que la duración de la sesión
     * respete la configuración de seguridad.
     */
    public function test_session_respects_configured_lifetime(): void
    {
        // Configurar una duración de cinco minutos.
        config(['security.session_lifetime' => 5]);

        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Recuperar la sesión y su token.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        // Verificar que la sesión expire exactamente
        // cinco minutos después de su creación.
        $this->assertTrue(
            $session->login_at
                ->copy()
                ->addMinutes(5)
                ->equalTo($session->expires_at)
        );

        // Verificar que el token y la sesión
        // tengan la misma fecha de expiración.
        $this->assertTrue(
            $session->expires_at->equalTo(
                $session->token->expires_at
            )
        );

        // Simular el transcurso de seis minutos.
        $this->travel(6)->minutes();

        // Verificar que el acceso sea rechazado.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertUnauthorized();

        // Restaurar el tiempo original.
        $this->travelBack();
    }

    /**
     * Verificar que una sesión expirada no impida
     * realizar un nuevo inicio de sesión.
     */
    public function test_user_can_login_again_after_session_expires(): void
    {
        // Configurar una duración de cinco minutos.
        config(['security.session_lifetime' => 5]);

        // Crear un usuario y generar la primera sesión.
        $user = User::factory()->create();

        $firstLogin = $this->loginUser($user);

        // Simular la expiración de la primera sesión.
        $this->travel(6)->minutes();

        // Generar una nueva sesión.
        $secondLogin = $this->loginUser($user);

        // Recuperar la sesión anterior.
        $oldSession = UserSession::findOrFail(
            $firstLogin['session_id']
        );

        // Verificar que la sesión anterior se finalice.
        $this->assertNull($oldSession->active_user_id);

        $this->assertNull(
            $oldSession->personal_access_token_id
        );

        $this->assertNotNull($oldSession->logout_at);

        $this->assertNotNull($oldSession->revoked_at);

        $this->assertSame(
            'EXPIRED',
            $oldSession->end_reason
        );

        // Verificar que se conserve el historial.
        $this->assertDatabaseCount('user_sessions', 2);

        // Solamente debe existir el token nuevo.
        $this->assertDatabaseCount(
            'personal_access_tokens',
            1
        );

        // Verificar que la nueva sesión esté activa.
        $newSession = UserSession::findOrFail(
            $secondLogin['session_id']
        );

        $this->assertTrue($newSession->isActive());

        // Verificar que el token anterior sea rechazado.
        $this->requestAuthenticatedUser(
            $firstLogin['token']
        )->assertUnauthorized();

        // Verificar que el nuevo token funcione.
        $this->requestAuthenticatedUser(
            $secondLogin['token']
        )->assertOk();

        // Restaurar el tiempo original.
        $this->travelBack();
    }
}
