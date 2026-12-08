<?php

namespace App\Services;

use App\Models\Person;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

class UserService
{
    // Cantidad máxima de reintentos por correo duplicado.
    private const MAX_ATTEMPTS = 5;

    /**
     * Inyección de dependencias.
     */
    public function __construct(
        private EmailGeneratorService $emailGenerator,
        private AuditService $auditService
    ) {}

    /**
     * Crear una persona y su cuenta de usuario.
     */
    public function create(
        array $data,
        User $actor,
        ?Request $request = null
    ): User {

        // Verificar autorización.
        Gate::forUser($actor)->authorize('create', User::class);

        // Reintentar si existe una colisión de correo.
        for ($attempt = 1; $attempt <= self::MAX_ATTEMPTS; $attempt++) {

            try {

                return DB::transaction(function () use (
                    $data,
                    $actor,
                    $request
                ) {

                    // 1. Generar un correo disponible.
                    $email = $this->emailGenerator->generate(
                        $data['first_name'],
                        $data['first_last_name'],
                        $data['second_last_name'] ?? null
                    );

                    // 2. Crear los datos personales.
                    $person = Person::create(
                        Arr::only($data, [
                            'first_name',
                            'second_name',
                            'first_last_name',
                            'second_last_name',
                            'identification',
                            'birth_date',
                        ])
                    );

                    // 3. Crear la cuenta de usuario.
                    $user = User::create([
                        'person_id' => $person->id,
                        'name' => $person->full_name,
                        'username' => $data['username'],
                        'email' => $email,
                        'password' => $data['password'],
                    ]);

                    // El modelo User aplica automáticamente
                    // el hash de la contraseña.

                    // 4. Obtener el rol de usuario común.
                    $role = Role::where('name', 'USER')
                        ->where('is_active', true)
                        ->firstOrFail();

                    // 5. Asignar el rol.
                    $user->roles()->attach($role->id);

                    // 6. Registrar la auditoría.
                    $this->auditService->record(
                        event: 'USER_CREATED',
                        result: 'SUCCESS',
                        userId: $actor->id,
                        targetUserId: $user->id,
                        description: 'Usuario creado correctamente.',
                        request: $request
                    );

                    // 7. Retornar el usuario con sus relaciones.
                    return $user->load(['person', 'roles']);
                }, 3);
            } catch (UniqueConstraintViolationException $e) {

                // Identificar la restricción que produjo el error.
                $message = strtolower($e->getMessage());

                // Si el correo está duplicado, reintentar
                // utilizando una nueva transacción.
                if (str_contains($message, 'users_email_unique')) {

                    if ($attempt < self::MAX_ATTEMPTS) {
                        continue;
                    }

                    throw ValidationException::withMessages([
                        'email' => [
                            'No se pudo generar un correo único. Intente nuevamente.',
                        ],
                    ]);
                }

                // Procesar otras restricciones de unicidad.
                $this->handleUniqueViolation($e);
            }
        }

        throw ValidationException::withMessages([
            'email' => ['No se pudo generar el correo.'],
        ]);
    }

    /**
     * Actualizar los datos de una persona y su usuario.
     */
    public function update(
        User $target,
        array $data,
        User $actor,
        ?Request $request = null
    ): User {

        try {

            return DB::transaction(function () use (
                $target,
                $data,
                $actor,
                $request
            ) {

                // Bloquear la cuenta durante la actualización.
                $user = User::whereKey($target->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                // Verificar nuevamente los permisos.
                Gate::forUser($actor)->authorize('update', $user);

                // Bloquear también los datos personales.
                $person = Person::whereKey($user->person_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                // Seleccionar únicamente los campos permitidos.
                $personFields = [
                    'first_name',
                    'second_name',
                    'first_last_name',
                    'second_last_name',
                    'birth_date',
                ];

                // Solo un administrador puede cambiar
                // la identificación y username de otro usuario.
                $isManagingUser = $actor->isAdmin()
                    && $actor->id !== $user->id;

                if ($isManagingUser) {
                    $personFields[] = 'identification';
                }

                // Actualizar los datos personales.
                $person->fill(
                    Arr::only($data, $personFields)
                );

                $person->save();

                // Actualizar el nombre completo.
                $user->name = $person->full_name;

                // Actualizar el username si está permitido.
                if (
                    $isManagingUser &&
                    array_key_exists('username', $data)
                ) {
                    $user->username = $data['username'];
                }

                // El correo original se conserva.
                $user->save();

                // Registrar la auditoría.
                $this->auditService->record(
                    event: 'USER_UPDATED',
                    result: 'SUCCESS',
                    userId: $actor->id,
                    targetUserId: $user->id,
                    description: 'Usuario actualizado correctamente.',
                    request: $request
                );

                return $user->load(['person', 'roles']);
            }, 3);
        } catch (UniqueConstraintViolationException $e) {

            $this->handleUniqueViolation($e);
        }
    }

    /**
     * Eliminar lógicamente un usuario y su persona.
     */
    public function delete(
        User $target,
        User $actor,
        ?Request $request = null
    ): void {

        DB::transaction(function () use (
            $target,
            $actor,
            $request
        ) {

            // Bloquear el usuario durante la eliminación.
            $user = User::whereKey($target->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Verificar permisos de eliminación.
            Gate::forUser($actor)->authorize('delete', $user);

            $now = now();

            // Revocar las sesiones reservadas como activas.
            $user->sessions()
                ->whereNotNull('active_user_id')
                ->update([
                    'active_user_id' => null,
                    'revoked_at' => $now,
                    'logout_at' => $now,
                    'end_reason' => 'USER_DELETED',
                ]);

            // Eliminar los tokens de autenticación.
            $user->tokens()->delete();

            // Cambiar el estado administrativo.
            $user->status = User::STATUS_INACTIVE;
            $user->save();

            // Registrar la auditoría.
            $this->auditService->record(
                event: 'USER_DELETED',
                result: 'SUCCESS',
                userId: $actor->id,
                targetUserId: $user->id,
                description: 'Usuario eliminado lógicamente.',
                request: $request
            );

            // Eliminar lógicamente la cuenta.
            $user->delete();

            // Eliminar lógicamente los datos personales.
            $user->person()->delete();
        }, 3);
    }

    /**
     * Desbloquear una cuenta de usuario.
     */
    public function unlock(
        User $target,
        User $actor,
        ?Request $request = null
    ): User {

        return DB::transaction(function () use (
            $target,
            $actor,
            $request
        ) {

            // 1. Bloquear el registro durante la transacción.
            // Evita conflictos con intentos de login simultáneos.
            $user = User::whereKey($target->id)
                ->lockForUpdate()
                ->firstOrFail();

            // 2. Verificar los permisos del administrador.
            Gate::forUser($actor)->authorize('unlock', $user);

            // 3. Verificar que la cuenta esté bloqueada.
            // No debemos habilitar cuentas inactivas.
            if (!$user->isLocked()) {

                throw ValidationException::withMessages([
                    'status' => [
                        'La cuenta no se encuentra bloqueada.',
                    ],
                ]);
            }

            // 4. Restablecer el estado de la cuenta.
            $user->status = User::STATUS_ACTIVE;

            // 5. Reiniciar el contador de intentos fallidos.
            $user->failed_attempts = 0;

            // 6. Eliminar la fecha de bloqueo.
            $user->locked_at = null;

            // 7. Guardar los cambios.
            $user->save();

            // 8. Registrar la acción administrativa.
            $this->auditService->record(
                event: 'ACCOUNT_UNLOCKED',
                result: 'SUCCESS',
                userId: $actor->id,
                targetUserId: $user->id,
                description: 'Cuenta desbloqueada por un administrador.',
                request: $request
            );

            // 9. Retornar el usuario actualizado.
            return $user->load(['person', 'roles']);
        }, 3);
    }

    /**
     * Convertir errores de unicidad en errores de validación.
     */
    private function handleUniqueViolation(
        UniqueConstraintViolationException $e
    ): never {

        $message = strtolower($e->getMessage());

        if (str_contains($message, 'users_username_unique')) {

            throw ValidationException::withMessages([
                'username' => [
                    'El nombre de usuario ya existe.',
                ],
            ]);
        }

        if (str_contains($message, 'persons_identification_unique')) {

            throw ValidationException::withMessages([
                'identification' => [
                    'La identificación ya se encuentra registrada.',
                ],
            ]);
        }

        // Si es una restricción desconocida,
        // permitir que Laravel gestione la excepción.
        throw $e;
    }
}
