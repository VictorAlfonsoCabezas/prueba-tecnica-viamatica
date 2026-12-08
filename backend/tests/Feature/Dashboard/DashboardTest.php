<?php

namespace Tests\Feature\Dashboard;

use App\Models\User;
use App\Models\Role;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['ADMIN', 'USER'] as $name) {

            Role::create([
                'name' => $name,
                'description' => $name,
                'is_active' => true,
            ]);
        }
    }

    // Crear usuario con un rol determinado.
    private function createUser(string $role = 'USER'): User
    {
        $user = User::factory()->create();

        $user->roles()->attach(
            Role::where('name', $role)->firstOrFail()->id
        );

        return $user;
    }

    // Obtener token mediante autenticación real.
    private function loginUser(User $user): string
    {
        $this->app['auth']->forgetGuards();

        return $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => UserFactory::DEFAULT_PASSWORD,
        ])
            ->assertOk()
            ->json('data.token');
    }

    // Consultar estadísticas administrativas.
    private function statistics(string $token)
    {
        $this->app['auth']->forgetGuards();

        return $this->getJson('/api/dashboard/statistics', [
            'Authorization' => 'Bearer ' . $token,
        ]);
    }

    // El administrador puede consultar estadísticas.
    public function test_admin_can_view_statistics(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $this->statistics($token)
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'total_users',
                    'active_users',
                    'inactive_users',
                    'locked_users',
                    'active_sessions',
                    'total_sessions',
                    'failed_attempts',
                ],
            ]);
    }

    // Un usuario común no puede acceder al dashboard.
    public function test_common_user_cannot_view_statistics(): void
    {
        $user = $this->createUser();

        $token = $this->loginUser($user);

        $this->statistics($token)
            ->assertForbidden();
    }

    // El dashboard requiere autenticación.
    public function test_statistics_require_authentication(): void
    {
        $this->getJson('/api/dashboard/statistics')
            ->assertUnauthorized();
    }

    // Verificar los indicadores de cuentas.
    public function test_account_statistics_are_correct(): void
    {
        $admin = $this->createUser('ADMIN');

        $this->createUser();
        $this->createUser();

        User::factory()->locked()->create();

        User::factory()->inactive()->create();

        $deletedUser = $this->createUser();

        $deletedUser->delete();

        $token = $this->loginUser($admin);

        $this->statistics($token)
            ->assertOk()
            ->assertJsonPath('data.total_users', 4)
            ->assertJsonPath('data.active_users', 2)
            ->assertJsonPath('data.locked_users', 1)
            ->assertJsonPath('data.inactive_users', 1);
    }

    // Verificar las sesiones activas e históricas.
    public function test_session_statistics_are_correct(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = $this->createUser();

        $adminToken = $this->loginUser($admin);

        $userToken = $this->loginUser($user);

        $this->statistics($adminToken)
            ->assertOk()
            ->assertJsonPath('data.active_sessions', 2)
            ->assertJsonPath('data.total_sessions', 2);

        $this->app['auth']->forgetGuards();

        $this->postJson('/api/logout', [], [
            'Authorization' => 'Bearer ' . $userToken,
        ])->assertOk();

        $this->statistics($adminToken)
            ->assertOk()
            ->assertJsonPath('data.active_sessions', 1)
            ->assertJsonPath('data.total_sessions', 2);
    }

    // Verificar los intentos fallidos registrados.
    public function test_failed_attempt_statistics_are_correct(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = $this->createUser();

        for ($i = 0; $i < 2; $i++) {

            $this->postJson('/api/login', [
                'login' => $user->username,
                'password' => 'Incorrecta@2026',
            ])->assertUnauthorized();
        }

        $token = $this->loginUser($admin);

        $this->statistics($token)
            ->assertOk()
            ->assertJsonPath('data.failed_attempts', 2);
    }
}