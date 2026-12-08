<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\UserSession;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LogoutTest extends TestCase
{
    // Aislar la base de datos de cada prueba.
    use RefreshDatabase;

    /**
     * Generar una sesión real mediante el endpoint
     * de autenticación.
     */
    private function loginUser(User $user): array
    {
        // Reiniciar los guards de autenticación.
        $this->app['auth']->forgetGuards();

        // Enviar las credenciales del usuario.
        $response = $this->postJson('/api/login', [

            'login' => $user->username,

            'password' => UserFactory::DEFAULT_PASSWORD,

        ]);

        // Verificar el inicio de sesión.
        $response->assertOk();

        // Retornar los datos de autenticación.
        return $response->json('data');
    }

    /**
     * Ejecutar el cierre de sesión utilizando
     * un token real de Sanctum.
     */
    private function logoutUser(string $token)
    {
        // Simular una nueva petición independiente.
        $this->app['auth']->forgetGuards();

        // Ejecutar el endpoint de cierre de sesión.
        return $this->postJson('/api/logout', [], [
            'Authorization' => 'Bearer ' . $token,
        ]);
    }

    /**
     * Consultar un endpoint protegido utilizando
     * el token recibido.
     */
    private function requestAuthenticatedUser(string $token)
    {
        // Reiniciar el estado de autenticación.
        $this->app['auth']->forgetGuards();

        return $this->getJson('/api/me', [
            'Authorization' => 'Bearer ' . $token,
        ]);
    }

    /**
     * Verificar que un usuario autenticado
     * pueda cerrar su sesión correctamente.
     */
    public function test_authenticated_user_can_logout(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Ejecutar el cierre de sesión.
        $response = $this->logoutUser(
            $data['token']
        );

        // Verificar la respuesta exitosa.
        $response->assertOk();

        $response->assertJsonPath(
            'message',
            'Sesión cerrada correctamente.'
        );

        // Recuperar la sesión finalizada.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        // Verificar la liberación de la sesión activa.
        $this->assertNull($session->active_user_id);

        // Verificar las fechas de finalización.
        $this->assertNotNull($session->logout_at);

        $this->assertNotNull($session->revoked_at);

        // Verificar el motivo de finalización.
        $this->assertSame(
            'LOGOUT',
            $session->end_reason
        );

        // Verificar que la sesión ya no esté activa.
        $this->assertFalse($session->isActive());

        // El historial debe conservarse.
        $this->assertDatabaseCount('user_sessions', 1);
    }

    /**
     * Verificar que el cierre de sesión
     * elimine el token de autenticación.
     */
    public function test_logout_revokes_authentication_token(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Recuperar la sesión y el ID del token.
        $session = UserSession::findOrFail(
            $data['session_id']
        );

        $tokenId = $session->personal_access_token_id;

        // Verificar que el token exista antes del logout.
        $this->assertDatabaseHas(
            'personal_access_tokens',
            ['id' => $tokenId]
        );

        // Cerrar la sesión.
        $this->logoutUser(
            $data['token']
        )->assertOk();

        // Verificar la eliminación del token.
        $this->assertDatabaseMissing(
            'personal_access_tokens',
            ['id' => $tokenId]
        );

        // Recuperar la sesión actualizada.
        $session->refresh();

        // Verificar el comportamiento de nullOnDelete().
        $this->assertNull(
            $session->personal_access_token_id
        );

        // No deben existir tokens activos.
        $this->assertDatabaseCount(
            'personal_access_tokens',
            0
        );
    }

    /**
     * Verificar que un token utilizado anteriormente
     * no pueda reutilizarse después del logout.
     */
    public function test_token_cannot_be_reused_after_logout(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Verificar que el token funcione inicialmente.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertOk();

        // Cerrar la sesión.
        $this->logoutUser(
            $data['token']
        )->assertOk();

        // Intentar reutilizar el token eliminado.
        $this->requestAuthenticatedUser(
            $data['token']
        )->assertUnauthorized();
    }

    /**
     * Verificar que el usuario pueda iniciar sesión
     * nuevamente después de cerrar su sesión anterior.
     */
    public function test_user_can_login_again_after_logout(): void
    {
        // Crear un usuario y generar una sesión.
        $user = User::factory()->create();

        $firstLogin = $this->loginUser($user);

        // Finalizar la primera sesión.
        $this->logoutUser(
            $firstLogin['token']
        )->assertOk();

        // Generar una nueva sesión.
        $secondLogin = $this->loginUser($user);

        // Verificar que se genere un token diferente.
        $this->assertNotSame(
            $firstLogin['token'],
            $secondLogin['token']
        );

        // Verificar que la sesión sea diferente.
        $this->assertNotEquals(
            $firstLogin['session_id'],
            $secondLogin['session_id']
        );

        // Verificar que se conserve el historial.
        $this->assertDatabaseCount('user_sessions', 2);

        // Solamente debe existir el token nuevo.
        $this->assertDatabaseCount(
            'personal_access_tokens',
            1
        );

        // Verificar que solamente exista una sesión activa.
        $this->assertSame(
            1,
            UserSession::where(
                'active_user_id',
                $user->id
            )->count()
        );

        // Verificar que el token anterior no funcione.
        $this->requestAuthenticatedUser(
            $firstLogin['token']
        )->assertUnauthorized();

        // Verificar que el nuevo token permita el acceso.
        $this->requestAuthenticatedUser(
            $secondLogin['token']
        )->assertOk();
    }

    /**
     * Verificar que el cierre de sesión requiera
     * autenticación.
     */
    public function test_logout_requires_authentication(): void
    {
        // Ejecutar el logout sin enviar un token.
        $response = $this->postJson('/api/logout');

        // Verificar que se rechace la petición.
        $response->assertUnauthorized();
    }

    /**
     * Verificar que no se pueda cerrar dos veces
     * una sesión utilizando el mismo token.
     */
    public function test_session_cannot_be_closed_twice(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Ejecutar el primer cierre de sesión.
        $this->logoutUser(
            $data['token']
        )->assertOk();

        // Intentar cerrar nuevamente la misma sesión.
        $this->logoutUser(
            $data['token']
        )->assertUnauthorized();

        // Verificar que el historial permanezca intacto.
        $this->assertDatabaseCount('user_sessions', 1);
    }

    /**
     * Verificar que cerrar una sesión no afecte
     * las sesiones de otros usuarios.
     */
    public function test_logout_does_not_affect_other_users(): void
    {
        // Crear dos usuarios diferentes.
        $firstUser = User::factory()->create();

        $secondUser = User::factory()->create();

        // Generar una sesión para cada usuario.
        $firstLogin = $this->loginUser($firstUser);

        $secondLogin = $this->loginUser($secondUser);

        // Cerrar únicamente la primera sesión.
        $this->logoutUser(
            $firstLogin['token']
        )->assertOk();

        // Verificar que el primer token sea rechazado.
        $this->requestAuthenticatedUser(
            $firstLogin['token']
        )->assertUnauthorized();

        // Verificar que el segundo token siga funcionando.
        $this->requestAuthenticatedUser(
            $secondLogin['token']
        )->assertOk()->assertJsonPath(
            'data.id',
            $secondUser->id
        );

        // Recuperar ambas sesiones.
        $firstSession = UserSession::findOrFail(
            $firstLogin['session_id']
        );

        $secondSession = UserSession::findOrFail(
            $secondLogin['session_id']
        );

        // Verificar la independencia de las sesiones.
        $this->assertFalse($firstSession->isActive());

        $this->assertTrue($secondSession->isActive());

        // Solamente debe permanecer el segundo token.
        $this->assertDatabaseCount(
            'personal_access_tokens',
            1
        );
    }

    /**
     * Verificar que el cierre de sesión genere
     * un registro de auditoría.
     */
    public function test_logout_creates_audit_log(): void
    {
        // Crear un usuario e iniciar sesión.
        $user = User::factory()->create();

        $data = $this->loginUser($user);

        // Cerrar la sesión.
        $this->logoutUser(
            $data['token']
        )->assertOk();

        // Verificar el registro del evento de auditoría.
        $this->assertDatabaseHas('audit_logs', [

            'user_id' => $user->id,

            'target_user_id' => $user->id,

            'event' => 'LOGOUT',

            'result' => 'SUCCESS',

            'description' => 'Sesión cerrada correctamente.',

        ]);
    }
}
