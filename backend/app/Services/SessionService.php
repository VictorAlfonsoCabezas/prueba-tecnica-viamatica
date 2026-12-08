<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpException;

class SessionService
{
    /**
     * Inyectar el servicio de auditoría.
     */
    public function __construct(
        private AuditService $auditService
    ) {}

    /**
     * Crear una nueva sesión de autenticación.
     */
    public function create(
        User $user,
        Request $request
    ): array {

        return DB::transaction(function () use (
            $user,
            $request
        ) {

            // 1. Bloquear el usuario durante la transacción.
            // Evita que dos peticiones simultáneas
            // puedan crear sesiones al mismo tiempo.
            $user = User::whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // 2. Verificar que la cuenta esté habilitada.
            if (!$user->isActive()) {

                throw new HttpException(
                    403,
                    'La cuenta no se encuentra habilitada.'
                );
            }

            // 3. Liberar sesiones expiradas o inválidas.
            $this->closeExpiredSessions($user);

            // 4. Verificar si existe una sesión activa.
            $activeSession = $this->getActiveSession($user);

            if ($activeSession !== null) {

                throw new HttpException(
                    409,
                    'El usuario ya tiene una sesión activa.'
                );
            }

            // 5. Obtener la duración configurada.
            // El valor predeterminado es de 60 minutos.
            $lifetime = max(
                1,
                (int) config('security.session_lifetime', 60)
            );

            $now = now();

            $expiresAt = $now->copy()
                ->addMinutes($lifetime);

            // 6. Generar un token mediante Laravel Sanctum.
            // El token también tendrá una fecha de expiración.
            $newToken = $user->createToken(
                'auth-session',
                ['*'],
                $expiresAt
            );

            // 7. Registrar la sesión en nuestra tabla.
            $session = $user->sessions()->create([

                'personal_access_token_id' =>
                $newToken->accessToken->id,

                // Reserva única de sesión activa.
                'active_user_id' => $user->id,

                'ip_address' => $request->ip(),

                'user_agent' => $request->userAgent(),

                'login_at' => $now,

                'expires_at' => $expiresAt,

            ]);

            // 8. Actualizar la fecha del último acceso.
            $user->last_login_at = $now;

            $user->save();

            // 9. Registrar el evento de auditoría.
            $this->auditService->record(
                event: 'LOGIN_SUCCESS',
                result: 'SUCCESS',
                userId: $user->id,
                targetUserId: $user->id,
                description: 'Inicio de sesión exitoso.',
                request: $request
            );

            // 10. Retornar la información de autenticación.
            return [

                'token' => $newToken->plainTextToken,

                'token_type' => 'Bearer',

                'expires_at' => $expiresAt->toISOString(),

                'session_id' => $session->id,

                'user' => $user->load([
                    'person',
                    'roles',
                ]),

            ];
        }, 3);
    }

    /**
     * Obtener la sesión activa de un usuario.
     */
    public function getActiveSession(
        User $user
    ): ?UserSession {

        return $user->sessions()

            // La sesión debe estar reservada como activa.
            ->where('active_user_id', $user->id)

            // No debe estar cerrada.
            ->whereNull('logout_at')

            // No debe estar revocada.
            ->whereNull('revoked_at')

            // Debe tener un token asociado.
            ->whereNotNull('personal_access_token_id')

            // El token debe existir.
            ->whereHas('token', function ($query) {

                $query->where(function ($query) {

                    $query->whereNull('expires_at')
                        ->orWhere('expires_at', '>', now());
                });
            })

            // La sesión no debe estar expirada.
            ->where('expires_at', '>', now())

            ->first();
    }

    /**
     * Liberar sesiones expiradas o inválidas.
     *
     * Este método debe ejecutarse dentro de una
     * transacción con el usuario previamente bloqueado.
     */
    private function closeExpiredSessions(
        User $user
    ): void {

        // Obtener las sesiones reservadas como activas.
        $sessions = $user->sessions()
            ->whereNotNull('active_user_id')
            ->lockForUpdate()
            ->get();

        foreach ($sessions as $session) {

            // Comprobar si el token todavía existe.
            $token = $session->token;

            $tokenIsValid = $token !== null
                && (
                    $token->expires_at === null
                    || $token->expires_at->isFuture()
                );

            // Si la sesión o el token ya no son válidos,
            // finalizar la sesión y liberar la reserva.
            if (!$session->isActive() || !$tokenIsValid) {

                $reason = $session->expires_at?->isPast()
                    ? 'EXPIRED'
                    : 'INVALID_SESSION';

                $this->finishSession(
                    $session,
                    $reason
                );
            }
        }
    }

    /**
     * Cerrar la sesión correspondiente al token actual.
     */
    public function close(
        User $user,
        Request $request
    ): void {

        DB::transaction(function () use (
            $user,
            $request
        ) {

            // Bloquear el usuario para mantener
            // el mismo orden de bloqueo que en create().
            $user = User::whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Obtener el token utilizado en la petición.
            $token = $request->user()->currentAccessToken();

            // Verificar que sea un token personal de Sanctum.
            if (!$token instanceof
                \Laravel\Sanctum\PersonalAccessToken) {

                throw new HttpException(
                    401,
                    'Token de autenticación inválido.'
                );
            }

            // Buscar la sesión asociada al token.
            $session = $user->sessions()
                ->where(
                    'personal_access_token_id',
                    $token->id
                )
                ->lockForUpdate()
                ->first();

            // Finalizar la sesión si existe.
            if ($session !== null) {

                $this->finishSession(
                    $session,
                    'LOGOUT'
                );
            } else {

                // Revocar el token aunque no tenga
                // una sesión registrada.
                $user->tokens()
                    ->whereKey($token->id)
                    ->delete();
            }

            // Registrar el cierre de sesión.
            $this->auditService->record(
                event: 'LOGOUT',
                result: 'SUCCESS',
                userId: $user->id,
                targetUserId: $user->id,
                description: 'Sesión cerrada correctamente.',
                request: $request
            );
        }, 3);
    }

    /**
     * Revocar todas las sesiones y tokens de un usuario.
     *
     * Este método es interno. El servicio que lo invoque
     * debe comprobar previamente sus permisos.
     */
    public function revokeAll(
        User $user,
        string $reason = 'REVOKED'
    ): void {

        DB::transaction(function () use (
            $user,
            $reason
        ) {

            // Bloquear el usuario.
            $user = User::whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Obtener las sesiones reservadas.
            $sessions = $user->sessions()
                ->whereNotNull('active_user_id')
                ->lockForUpdate()
                ->get();

            // Finalizar todas las sesiones.
            foreach ($sessions as $session) {

                $this->finishSession(
                    $session,
                    $reason
                );
            }

            // Eliminar cualquier token restante.
            $user->tokens()->delete();
        }, 3);
    }

    /**
     * Finalizar una sesión y revocar su token.
     *
     * Método privado para evitar duplicar lógica.
     * Debe ejecutarse dentro de una transacción.
     */
    private function finishSession(
        UserSession $session,
        string $reason
    ): void {

        $now = now();

        // Guardar el ID del token antes de finalizar.
        $tokenId = $session->personal_access_token_id;

        // Liberar la reserva de sesión activa.
        $session->active_user_id = null;

        // Registrar la fecha de cierre.
        $session->logout_at ??= $now;

        // Registrar la fecha de revocación.
        $session->revoked_at ??= $now;

        // Registrar el motivo de finalización.
        $session->end_reason = $reason;

        $session->save();

        // Eliminar el token asociado.
        if ($tokenId !== null) {

            $session->token()->delete();
        }

        // La restricción nullOnDelete() de la migración
        // establecerá personal_access_token_id en NULL.
    }
}
