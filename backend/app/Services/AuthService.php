<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AuthService
{
    /**
     * Inyectar los servicios necesarios.
     */
    public function __construct(
        private SessionService $sessionService,
        private AuditService $auditService
    ) {}

    /**
     * Autenticar un usuario mediante correo o username.
     */
    public function login(
        array $credentials,
        Request $request
    ): array {

        // Obtener las credenciales validadas.
        $login = trim($credentials['login']);
        $password = $credentials['password'];

        // Ejecutar el proceso dentro de una transacción.
        $result = DB::transaction(function () use (
            $login,
            $password,
            $request
        ) {

            // 1. Buscar el usuario por correo o username.
            // Bloquear el registro para evitar problemas
            // con intentos de acceso simultáneos.
            $user = User::query()
                ->where(function ($query) use ($login) {

                    $query->where('username', $login)
                        ->orWhere('email', $login);
                })
                ->lockForUpdate()
                ->first();

            // 2. Verificar si el usuario existe.
            if ($user === null) {

                // Ejecutar una operación de hash para reducir
                // diferencias de tiempo en la respuesta.
                Hash::make($password);

                // Registrar el intento fallido.
                $this->auditService->record(
                    event: 'LOGIN_FAILED',
                    result: 'FAILED',
                    description: 'Credenciales incorrectas.',
                    request: $request
                );

                return [
                    'success' => false,
                    'status' => 401,
                    'message' => 'Credenciales incorrectas.',
                ];
            }

            // 3. Verificar la contraseña almacenada.
            $passwordIsValid = Hash::check(
                $password,
                $user->password
            );

            // 4. Verificar el estado de la cuenta.
            if (!$user->isActive()) {

                $this->auditService->record(
                    event: 'LOGIN_DENIED',
                    result: 'FAILED',
                    userId: $user->id,
                    targetUserId: $user->id,
                    description: 'Cuenta no habilitada.',
                    request: $request
                );

                // No revelar el estado de una cuenta
                // cuando la contraseña es incorrecta.
                if (!$passwordIsValid) {

                    return [
                        'success' => false,
                        'status' => 401,
                        'message' => 'Credenciales incorrectas.',
                    ];
                }

                return [
                    'success' => false,
                    'status' => 403,
                    'message' => $user->isLocked()
                        ? 'La cuenta se encuentra bloqueada.'
                        : 'La cuenta no se encuentra habilitada.',
                ];
            }

            // 5. Procesar una contraseña incorrecta.
            if (!$passwordIsValid) {

                return $this->handleFailedAttempt(
                    $user,
                    $request
                );
            }

            // 6. Reiniciar el contador de intentos fallidos.
            $user->failed_attempts = 0;

            $user->save();

            // 7. Crear la sesión mediante SessionService.
            try {

                $session = $this->sessionService->create(
                    $user,
                    $request
                );
            } catch (HttpException $exception) {

                // Registrar el rechazo por sesión simultánea.
                if ($exception->getStatusCode() !== 409) {
                    throw $exception;
                }

                $this->auditService->record(
                    event: 'LOGIN_DENIED',
                    result: 'FAILED',
                    userId: $user->id,
                    targetUserId: $user->id,
                    description: 'El usuario ya tiene una sesión activa.',
                    request: $request
                );

                return [
                    'success' => false,
                    'status' => 409,
                    'message' => 'El usuario ya tiene una sesión activa.',
                ];
            }

            // 8. Retornar los datos de autenticación.
            return [
                'success' => true,
                'data' => $session,
            ];
        }, 3);

        // 9. Generar la excepción fuera de la transacción.
        // Esto permite conservar los intentos fallidos,
        // bloqueos y registros de auditoría.
        if (!$result['success']) {

            throw new HttpException(
                $result['status'],
                $result['message']
            );
        }

        return $result['data'];
    }

    /**
     * Procesar un intento de autenticación fallido.
     */
    private function handleFailedAttempt(
        User $user,
        Request $request
    ): array {

        // Obtener el máximo de intentos configurados.
        $maxAttempts = max(
            1,
            (int) config('security.max_failed_attempts', 3)
        );

        // Incrementar el contador.
        $user->failed_attempts =
            (int) $user->failed_attempts + 1;

        // Verificar si alcanzó el máximo permitido.
        $mustLock = $user->failed_attempts >= $maxAttempts;

        if ($mustLock) {

            // Cambiar el estado de la cuenta.
            $user->status = User::STATUS_LOCKED;

            // Registrar la fecha del bloqueo.
            $user->locked_at = now();
        }

        // Guardar los cambios del usuario.
        $user->save();

        // Registrar el intento fallido.
        $this->auditService->record(
            event: 'LOGIN_FAILED',
            result: 'FAILED',
            userId: $user->id,
            targetUserId: $user->id,
            description: sprintf(
                'Intento de autenticación fallido: %d de %d.',
                $user->failed_attempts,
                $maxAttempts
            ),
            request: $request
        );

        // Si alcanzó el límite, bloquear sus sesiones.
        if ($mustLock) {

            // Revocar sesiones y tokens existentes.
            $this->sessionService->revokeAll(
                $user,
                'ACCOUNT_LOCKED'
            );

            // Registrar el bloqueo automático.
            $this->auditService->record(
                event: 'ACCOUNT_LOCKED',
                result: 'SUCCESS',
                targetUserId: $user->id,
                description: 'Cuenta bloqueada automáticamente.',
                request: $request
            );
        }

        // Mantener una respuesta genérica para no revelar
        // información de la cuenta con una clave incorrecta.
        return [
            'success' => false,
            'status' => 401,
            'message' => 'Credenciales incorrectas.',
        ];
    }

    /**
     * Cerrar la sesión del usuario autenticado.
     */
    public function logout(
        User $user,
        Request $request
    ): void {

        // Delegar el cierre de sesión al servicio
        // responsable de administrar los tokens.
        $this->sessionService->close(
            $user,
            $request
        );
    }
}
