<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditService
{
    /**
     * Registrar un evento de auditoría.
     */
    public function record(
        string $event,
        string $result,
        ?int $userId = null,
        ?int $targetUserId = null,
        ?string $description = null,
        ?Request $request = null
    ): AuditLog {

        // Guardar únicamente información permitida.
        return AuditLog::create([

            'user_id' => $userId,

            'target_user_id' => $targetUserId,

            'event' => $event,

            'result' => $result,

            'description' => $description,

            'ip_address' => $request?->ip(),

            'user_agent' => $request?->userAgent(),

        ]);
    }
}
