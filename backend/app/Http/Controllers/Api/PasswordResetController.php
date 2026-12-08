<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ForgotPasswordRequest;
use App\Http\Requests\ResetPasswordRequest;
use App\Services\PasswordResetService;
use Illuminate\Http\JsonResponse;

class PasswordResetController extends Controller
{
    public function __construct(
        private PasswordResetService $passwordResetService
    ) {}

    public function forgot(
        ForgotPasswordRequest $request
    ): JsonResponse {

        $this->passwordResetService->sendResetLink(
            $request->validated('email')
        );

        // Respuesta genérica para evitar enumerar cuentas.
        return response()->json([
            'message' => 'Si el correo está registrado, recibirás las instrucciones para recuperar tu contraseña.',
        ], 200);
    }

    public function reset(
        ResetPasswordRequest $request
    ): JsonResponse {

        $success = $this->passwordResetService->reset(
            $request->validated()
        );

        if (!$success) {
            return response()->json([
                'message' => 'El token es inválido o ha expirado.',
            ], 422);
        }

        return response()->json([
            'message' => 'Contraseña actualizada correctamente.',
        ], 200);
    }
}