<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Services\WelcomeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private AuthService $authService,
        private WelcomeService $welcomeService
    ) {}

    /**
     * Iniciar sesión.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        $data = $this->authService->login(
            $credentials,
            $request
        );

        return response()->json([
            'message' => 'Inicio de sesión exitoso.',
            'data' => $data,
        ], 200);
    }

    /**
     * Cerrar sesión.
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        $this->authService->logout(
            $user,
            $request
        );

        return response()->json([
            'message' => 'Sesión cerrada correctamente.',
        ], 200);
    }

    /**
     * Obtener información del usuario autenticado.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        $user->load([
            'person',
            'roles',
        ]);

        return response()->json([

            'data' => new UserResource($user),

            'security' => $this->welcomeService
                ->getInformation($user),

        ], 200);
    }
}