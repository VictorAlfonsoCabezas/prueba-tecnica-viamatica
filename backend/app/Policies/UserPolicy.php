<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /**
     * Permitir listar usuarios únicamente a administradores.
     */
    public function viewAny(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    /**
     * Consultar un usuario específico.
     */
    public function view(User $user, User $target): bool
    {
        if (!$user->isActive()) {
            return false;
        }

        // Puede consultar su propia información.
        if ($user->id === $target->id) {
            return true;
        }

        // Un administrador puede consultar usuarios comunes.
        return $user->isAdmin() && !$target->isAdmin();
    }

    /**
     * Crear usuarios.
     */
    public function create(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }

    /**
     * Actualizar usuarios.
     */
    public function update(User $user, User $target): bool
    {
        if (!$user->isActive()) {
            return false;
        }

        // Permitir editar su propio perfil.
        if ($user->id === $target->id) {
            return true;
        }

        // Impedir modificar a otro administrador.
        if ($target->isAdmin()) {
            return false;
        }

        // Solo un administrador puede editar a otros usuarios.
        return $user->isAdmin();
    }

    /**
     * Eliminar usuarios mediante eliminación lógica.
     */
    public function delete(User $user, User $target): bool
    {
        return $user->isActive()
            && $user->isAdmin()
            && !$target->isAdmin()
            && $user->id !== $target->id;
    }

    /**
     * Desbloquear cuentas.
     */
    public function unlock(User $user, User $target): bool
    {
        return $user->isActive()
            && $user->isAdmin()
            && !$target->isAdmin();
    }

    /**
     * Permitir carga masiva.
     */
    public function import(User $user): bool
    {
        return $user->isActive() && $user->isAdmin();
    }
}
