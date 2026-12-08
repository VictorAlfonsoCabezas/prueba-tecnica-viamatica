<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WelcomeTest extends TestCase
{
    use RefreshDatabase;

    // Autenticar al usuario y obtener su token.
    private function loginUser(User $user): string
    {
        $this->app['auth']->forgetGuards();

        return $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => 'Prueba@2026',
        ])
            ->assertOk()
            ->json('data.token');
    }

    // Consultar la información del usuario autenticado.
    private function getInformation(string $token)
    {
        $this->app['auth']->forgetGuards();

        return $this->getJson('/api/me', [
            'Authorization' => 'Bearer ' . $token,
        ]);
    }

    public function test_first_login_has_no_previous_session(): void
    {
        $user = User::factory()->create();

        $token = $this->loginUser($user);

        $this->getInformation($token)
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('security.previous_login_at', null)
            ->assertJsonPath('security.failed_attempts_total', 0)
            ->assertJsonStructure([
                'security' => [
                    'current_login_at',
                    'previous_login_at',
                    'failed_attempts_total',
                ],
            ]);
    }

    public function test_previous_session_is_returned(): void
    {
        $user = User::factory()->create();

        $token = $this->loginUser($user);

        $previousLogin = $user->sessions()
            ->firstOrFail()
            ->login_at
            ->toIso8601String();

        $this->app['auth']->forgetGuards();

        $this->postJson('/api/logout', [], [
            'Authorization' => 'Bearer ' . $token,
        ])->assertOk();

        $this->travel(1)->minutes();

        $newToken = $this->loginUser($user);

        $this->getInformation($newToken)
            ->assertOk()
            ->assertJsonPath(
                'security.previous_login_at',
                $previousLogin
            );
    }

    public function test_failed_attempts_are_preserved_in_history(): void
    {
        $user = User::factory()->create();

        // Generar dos intentos fallidos.
        for ($i = 0; $i < 2; $i++) {

            $this->postJson('/api/login', [
                'login' => $user->username,
                'password' => 'Incorrecta@2026',
            ])->assertUnauthorized();
        }

        $token = $this->loginUser($user);

        $this->getInformation($token)
            ->assertOk()
            ->assertJsonPath('data.failed_attempts', 0)
            ->assertJsonPath(
                'security.failed_attempts_total',
                2
            );
    }

    public function test_failed_attempts_belong_only_to_authenticated_user(): void
    {
        $user = User::factory()->create();

        $otherUser = User::factory()->create();

        $this->postJson('/api/login', [
            'login' => $otherUser->username,
            'password' => 'Incorrecta@2026',
        ])->assertUnauthorized();

        $token = $this->loginUser($user);

        $this->getInformation($token)
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath(
                'security.failed_attempts_total',
                0
            );
    }

    public function test_welcome_requires_authentication(): void
    {
        $this->getJson('/api/me')
            ->assertUnauthorized();
    }
}