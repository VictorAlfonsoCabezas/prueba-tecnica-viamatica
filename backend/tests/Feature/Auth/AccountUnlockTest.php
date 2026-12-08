<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\Role;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountUnlockTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Crear un usuario con el rol indicado.
     */
    private function createUser(string $roleName): User
    {
        $role = Role::firstOrCreate(
            ['name' => $roleName],
            [
                'description' => $roleName,
                'is_active' => true,
            ]
        );

        $user = User::factory()->create();

        $user->roles()->attach($role->id);

        return $user;
    }

    /**
     * Obtener un token mediante el login real.
     */
    private function loginUser(User $user): string
    {
        $this->app['auth']->forgetGuards();

        return $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => UserFactory::DEFAULT_PASSWORD,
        ])->assertOk()->json('data.token');
    }

    /**
     * Un administrador puede desbloquear una cuenta.
     */
    public function test_admin_can_unlock_account(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = User::factory()->locked()->create();

        $token = $this->loginUser($admin);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->patchJson("/api/users/{$user->id}/unlock")
            ->assertOk()
            ->assertJsonPath('data.status', User::STATUS_ACTIVE)
            ->assertJsonPath('data.failed_attempts', 0)
            ->assertJsonPath('data.locked_at', null);

        $user->refresh();

        $this->assertTrue($user->isActive());

        $this->assertSame(0, $user->failed_attempts);

        $this->assertNull($user->locked_at);

        // Verificar la auditoría.
        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $admin->id,
            'target_user_id' => $user->id,
            'event' => 'ACCOUNT_UNLOCKED',
            'result' => 'SUCCESS',
        ]);

        // Verificar que el usuario pueda iniciar sesión.
        $this->loginUser($user);
    }

    /**
     * Un usuario común no puede desbloquear cuentas.
     */
    public function test_common_user_cannot_unlock_account(): void
    {
        $actor = $this->createUser('USER');

        $target = User::factory()->locked()->create();

        $token = $this->loginUser($actor);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->patchJson("/api/users/{$target->id}/unlock")
            ->assertForbidden();

        $this->assertTrue($target->fresh()->isLocked());
    }

    /**
     * Un administrador no puede desbloquear
     * la cuenta de otro administrador.
     */
    public function test_admin_cannot_unlock_another_admin(): void
    {
        $admin = $this->createUser('ADMIN');

        $target = $this->createUser('ADMIN');

        $target->status = User::STATUS_LOCKED;
        $target->failed_attempts = 3;
        $target->locked_at = now();
        $target->save();

        $token = $this->loginUser($admin);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->patchJson("/api/users/{$target->id}/unlock")
            ->assertForbidden();

        $this->assertTrue($target->fresh()->isLocked());
    }

    /**
     * No se puede desbloquear una cuenta activa.
     */
    public function test_active_account_cannot_be_unlocked(): void
    {
        $admin = $this->createUser('ADMIN');

        $target = User::factory()->create();

        $token = $this->loginUser($admin);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->patchJson("/api/users/{$target->id}/unlock")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);
    }

    /**
     * No se puede reactivar una cuenta inactiva
     * mediante el desbloqueo.
     */
    public function test_inactive_account_cannot_be_unlocked(): void
    {
        $admin = $this->createUser('ADMIN');

        $target = User::factory()->inactive()->create();

        $token = $this->loginUser($admin);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->patchJson("/api/users/{$target->id}/unlock")
            ->assertUnprocessable();

        $this->assertSame(
            User::STATUS_INACTIVE,
            $target->fresh()->status
        );
    }

    /**
     * El endpoint requiere autenticación.
     */
    public function test_unlock_requires_authentication(): void
    {
        $target = User::factory()->locked()->create();

        $this->patchJson("/api/users/{$target->id}/unlock")
            ->assertUnauthorized();

        $this->assertTrue($target->fresh()->isLocked());
    }
}