<?php

namespace App\Services;

use App\Models\User;

/**
 * Servicio encargado de generar las estadísticas
 * del panel administrativo.
 */
class DashboardService
{
    /**
     * Obtener los indicadores de usuarios administrables.
     *
     * Se excluyen los usuarios con rol ADMIN,
     * siguiendo las reglas del listado de usuarios.
     *
     * @return array
     */
    public function getStatistics(): array
    {
        /*
        |--------------------------------------------------------------------------
        | Consultar estadísticas de usuarios
        |--------------------------------------------------------------------------
        |
        | Utilizamos una consulta agregada para obtener
        | todos los indicadores en una sola operación.
        |
        */

        $statistics = User::query()

            // Excluir usuarios con rol ADMIN.
            ->whereDoesntHave('roles', function ($query) {

                $query->where('roles.name', 'ADMIN');

            })

            // Contabilizar todos los usuarios administrables.
            ->selectRaw('COUNT(*) AS total_users')

            // Contabilizar usuarios activos.
            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS active_users',
                [User::STATUS_ACTIVE]
            )

            // Contabilizar usuarios inactivos.
            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS inactive_users',
                [User::STATUS_INACTIVE]
            )

            // Contabilizar usuarios bloqueados.
            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) AS locked_users',
                [User::STATUS_LOCKED]
            )

            // Ejecutar la consulta.
            ->first();


        /*
        |--------------------------------------------------------------------------
        | Construir la respuesta
        |--------------------------------------------------------------------------
        |
        | Convertimos los valores a enteros para garantizar
        | que la API siempre retorne valores numéricos.
        |
        | Si no existen usuarios, SUM puede retornar NULL.
        | En ese caso retornamos cero.
        |
        */

        return [

            'total_users' => (int) ($statistics->total_users ?? 0),

            'active_users' => (int) ($statistics->active_users ?? 0),

            'inactive_users' => (int) ($statistics->inactive_users ?? 0),

            'locked_users' => (int) ($statistics->locked_users ?? 0),

        ];
    }
}