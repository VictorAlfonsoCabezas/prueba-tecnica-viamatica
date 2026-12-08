<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_request_password_reset(): void
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->postJson('/api/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        Notification::assertSentTo(
            $user,
            ResetPassword::class
        );
    }

    public function test_password_reset_does_not_reveal_accounts(): void
    {
        Notification::fake();

        $user = User::factory()->create();

        $existing = $this->postJson('/api/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $unknown = $this->postJson('/api/forgot-password', [
            'email' => 'noexiste@mail.com',
        ])->assertOk();

        $this->assertSame(
            $existing->json(),
            $unknown->json()
        );
    }

    public function test_user_can_reset_password(): void
    {
        $user = User::factory()->create();

        $token = Password::broker()->createToken($user);

        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NuevaClave@2026',
            'password_confirmation' => 'NuevaClave@2026',
        ])->assertOk();

        $this->assertTrue(
            Hash::check(
                'NuevaClave@2026',
                $user->fresh()->password
            )
        );

        $this->assertDatabaseMissing(
            'password_reset_tokens',
            ['email' => $user->email]
        );
    }

    public function test_reset_token_cannot_be_reused(): void
    {
        $user = User::factory()->create();

        $token = Password::broker()->createToken($user);

        $data = [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NuevaClave@2026',
            'password_confirmation' => 'NuevaClave@2026',
        ];

        $this->postJson('/api/reset-password', $data)
            ->assertOk();

        $this->postJson('/api/reset-password', $data)
            ->assertStatus(422);
    }

    public function test_expired_token_cannot_be_used(): void
    {
        $user = User::factory()->create();

        $token = Password::broker()->createToken($user);

        $this->travel(61)->minutes();

        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NuevaClave@2026',
            'password_confirmation' => 'NuevaClave@2026',
        ])->assertStatus(422);

        $this->travelBack();
    }

    public function test_password_reset_revokes_tokens(): void
    {
        $user = User::factory()->create();

        $user->createToken('test-session');

        $token = Password::broker()->createToken($user);

        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NuevaClave@2026',
            'password_confirmation' => 'NuevaClave@2026',
        ])->assertOk();

        $this->assertEquals(
            0,
            $user->tokens()->count()
        );
    }
}