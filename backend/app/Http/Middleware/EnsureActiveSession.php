<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\SessionService;
use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveSession
{
    /**
     * Inyectar el servicio responsable de administrar
     * y consultar las sesiones de autenticación.
     */
    public function __construct(
        private SessionService $sessionService
    ) {}

    /**
     * Validar que la petición corresponda a un usuario
     * habilitado y a una sesión de autenticación vigente.
     */
    public function handle(
        Request $request,
        Closure $next
    ): Response {

        // 1. Obtener el usuario autenticado mediante Sanctum.
        $user = $request->user();

        // Verificar que exista un usuario autenticado.
        if (!$user instanceof User) {

            return response()->json([
                'message' => 'Usuario no autenticado.',
            ], 401);
        }

        // 2. Verificar que la cuenta se encuentre habilitada.
        // Las cuentas bloqueadas o inactivas no podrán
        // continuar consumiendo los servicios de la API.
        if (!$user->isActive()) {

            return response()->json([
                'message' => $user->isLocked()
                    ? 'La cuenta se encuentra bloqueada.'
                    : 'La cuenta no se encuentra habilitada.',
            ], 403);
        }

        // 3. Obtener el token utilizado en la petición actual.
        $token = $user->currentAccessToken();

        // Verificar que sea un token personal de Sanctum.
        // No se permiten accesos sin un token persistente
        // asociado a una sesión de nuestro sistema.
        if (!$token instanceof PersonalAccessToken) {

            return response()->json([
                'message' => 'Token de autenticación inválido.',
            ], 401);
        }

        // 4. Consultar la sesión activa del usuario.
        // Reutilizamos el servicio para evitar duplicar
        // las reglas de validación de sesiones.
        $session = $this->sessionService
            ->getActiveSession($user);

        // Verificar que exista una sesión válida y vigente.
        if ($session === null) {

            return response()->json([
                'message' => 'La sesión ha expirado o no es válida.',
            ], 401);
        }

        // 5. Comprobar que el token utilizado en la petición
        // corresponda exactamente al token de la sesión activa.
        if (
            (string) $session->personal_access_token_id
            !== (string) $token->getKey()
        ) {

            return response()->json([
                'message' => 'El token no corresponde a la sesión activa.',
            ], 401);
        }

        // 6. Permitir que la petición continúe hacia
        // el siguiente middleware o controlador.
        return $next($request);
    }
}
