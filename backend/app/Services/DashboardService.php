<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /**
     * Obtener estadísticas del dashboard administrativo.
     */
    public function getStatistics(): array
    {
        // Utilizar el procedimiento almacenado en MySQL.
        if (DB::connection()->getDriverName() === 'mysql') {

            $statistics = DB::select(
                'CALL sp_dashboard_statistics()'
            )[0] ?? null;

            return $this->formatStatistics(
                (array) $statistics
            );
        }

        // Consulta equivalente para SQLite y pruebas.
        return $this->getPortableStatistics();
    }

    /**
     * Obtener estadísticas mediante consultas portables.
     */
    private function getPortableStatistics(): array
    {
        $statistics = User::query()

            ->whereDoesntHave('roles', function ($query) {

                $query->where('roles.name', 'ADMIN');

            })

            ->selectRaw('COUNT(*) AS total_users')

            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END)
                AS active_users',
                [User::STATUS_ACTIVE]
            )

            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END)
                AS inactive_users',
                [User::STATUS_INACTIVE]
            )

            ->selectRaw(
                'SUM(CASE WHEN status = ? THEN 1 ELSE 0 END)
                AS locked_users',
                [User::STATUS_LOCKED]
            )

            ->first();

        // Contabilizar sesiones vigentes y no revocadas.
        $activeSessions = DB::table('user_sessions as s')

            ->join(
                'users as u',
                'u.id',
                '=',
                's.user_id'
            )

            ->join(
                'personal_access_tokens as t',
                't.id',
                '=',
                's.personal_access_token_id'
            )

            ->whereColumn(
                's.active_user_id',
                's.user_id'
            )

            ->whereNull('s.logout_at')

            ->whereNull('s.revoked_at')

            ->where('s.expires_at', '>', now())

            ->where(function ($query) {

                $query->whereNull('t.expires_at')

                    ->orWhere(
                        't.expires_at',
                        '>',
                        now()
                    );

            })

            ->whereNull('u.deleted_at')

            ->where('u.status', User::STATUS_ACTIVE)

            ->count();

        // Total histórico de sesiones.
        $totalSessions = DB::table('user_sessions')
            ->count();

        // Total histórico de intentos fallidos.
        $failedAttempts = DB::table('audit_logs')

            ->where('event', 'LOGIN_FAILED')

            ->count();

        return $this->formatStatistics([

            'total_users' => $statistics->total_users ?? 0,

            'active_users' => $statistics->active_users ?? 0,

            'inactive_users' => $statistics->inactive_users ?? 0,

            'locked_users' => $statistics->locked_users ?? 0,

            'active_sessions' => $activeSessions,

            'total_sessions' => $totalSessions,

            'failed_attempts' => $failedAttempts,

        ]);
    }

    /**
     * Garantizar una respuesta consistente de la API.
     */
    private function formatStatistics(array $statistics): array
    {
        return [

            'total_users' =>
                (int) ($statistics['total_users'] ?? 0),

            'active_users' =>
                (int) ($statistics['active_users'] ?? 0),

            'inactive_users' =>
                (int) ($statistics['inactive_users'] ?? 0),

            'locked_users' =>
                (int) ($statistics['locked_users'] ?? 0),

            'active_sessions' =>
                (int) ($statistics['active_sessions'] ?? 0),

            'total_sessions' =>
                (int) ($statistics['total_sessions'] ?? 0),

            'failed_attempts' =>
                (int) ($statistics['failed_attempts'] ?? 0),

        ];
    }
}