<?php

namespace App\Services;

use App\Models\User;
use App\Models\AuditLog;

class WelcomeService
{
    /**
     * Obtener información histórica del usuario autenticado.
     */
    public function getInformation(User $user): array
    {
        // Identificar la sesión actual mediante su token.
        $token = $user->currentAccessToken();

        $currentSession = $user->sessions()
            ->where('personal_access_token_id', $token->id)
            ->firstOrFail();

        // Obtener la sesión anterior a la actual.
        $previousSession = $user->sessions()
            ->where('id', '<', $currentSession->id)
            ->orderByDesc('login_at')
            ->orderByDesc('id')
            ->first();

        // Contabilizar los intentos fallidos históricos.
        // No utilizar el contador de bloqueo de la cuenta.
        $failedAttempts = AuditLog::query()
            ->where('user_id', $user->id)
            ->where('event', 'LOGIN_FAILED')
            ->count();

        return [
            'current_login_at' =>
                $currentSession->login_at?->toIso8601String(),

            'previous_login_at' =>
                $previousSession?->login_at?->toIso8601String(),

            'failed_attempts_total' =>
                $failedAttempts,
        ];
    }
}