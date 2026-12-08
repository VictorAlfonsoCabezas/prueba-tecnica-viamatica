<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    /**
     * Inyectar el servicio de autenticación.
     *
     * El controlador se encarga de recibir las peticiones
     * HTTP y delegar las reglas de negocio al AuthService.
     */
    public function __construct(
        private AuthService $authService
    ) {}

    /**
     * Iniciar sesión mediante correo electrónico o username.
     *
     * POST /api/login
     */
    public function login(LoginRequest $request): JsonResponse
    {
        // 1. Obtener únicamente las credenciales validadas
        // por el FormRequest.
        $credentials = $request->validated();

        // 2. Delegar el proceso de autenticación al servicio.
        // El servicio valida las credenciales, controla los
        // intentos fallidos y administra la sesión del usuario.
        $data = $this->authService->login(
            $credentials,
            $request
        );

        // 3. Retornar los datos de autenticación generados
        // por el servicio, incluyendo los datos de la sesión.
        return response()->json([
            'message' => 'Inicio de sesión exitoso.',
            'data' => $data,
        ], 200);
    }

    /**
     * Cerrar la sesión del usuario autenticado.
     *
     * POST /api/logout
     */
    public function logout(Request $request): JsonResponse
    {
        // 1. Obtener el usuario autenticado mediante Sanctum.
        $user = $request->user();

        // 2. Delegar el cierre de sesión al servicio.
        // AuthService se encargará de solicitar la revocación
        // del token y el cierre de la sesión correspondiente.
        $this->authService->logout(
            $user,
            $request
        );

        // 3. Confirmar que la sesión se cerró correctamente.
        return response()->json([
            'message' => 'Sesión cerrada correctamente.',
        ], 200);
    }

    /**
     * Obtener la información del usuario autenticado.
     *
     * GET /api/me
     */
    public function me(Request $request): JsonResponse
    {
        // 1. Obtener el usuario autenticado.
        $user = $request->user();

        // 2. Cargar las relaciones necesarias para obtener
        // los datos personales y los roles del usuario.
        $user->load([
            'person',
            'roles',
        ]);

        // 3. Utilizar UserResource para controlar los datos
        // expuestos al frontend y evitar enviar información
        // sensible como contraseñas o tokens almacenados.
        return response()->json([
            'data' => new UserResource($user),
        ], 200);
    }
}
