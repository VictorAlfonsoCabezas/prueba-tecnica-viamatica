<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Auth\Events\PasswordReset;

class PasswordResetService
{
    public function __construct(
        private SessionService $sessionService
    ) {}

    /**
     * Enviar el enlace de recuperación.
     */
    public function sendResetLink(string $email): void
    {
        Password::sendResetLink([
            'email' => $email,
        ]);
    }

    /**
     * Restablecer la contraseña.
     */
    public function reset(array $data): bool
    {
        return DB::transaction(function () use ($data) {

            // Serializar las solicitudes del mismo usuario.
            $user = User::where('email', $data['email'])
                ->lockForUpdate()
                ->first();

            if (!$user) {
                return false;
            }

            $status = Password::reset(
                $data,
                function (User $user, string $password) {

                    // El modelo User aplica el hash automáticamente.
                    $user->password = $password;

                    $user->setRememberToken(
                        Str::random(60)
                    );

                    $user->save();

                    // Revocar las sesiones anteriores.
                    $this->sessionService->revokeAll(
                        $user,
                        'PASSWORD_RESET'
                    );

                    event(new PasswordReset($user));
                }
            );

            return $status === Password::PASSWORD_RESET;

        }, 3);
    }
}