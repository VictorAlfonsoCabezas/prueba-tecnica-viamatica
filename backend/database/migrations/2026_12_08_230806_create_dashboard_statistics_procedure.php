<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // SQLite no admite procedimientos almacenados.
        if (DB::connection()->getDriverName() !== 'mysql') {
            return;
        }

        DB::unprepared(
            'DROP PROCEDURE IF EXISTS sp_dashboard_statistics'
        );

        $procedure = <<<'PROCEDURE_BODY'
CREATE PROCEDURE sp_dashboard_statistics()
SQL SECURITY INVOKER
BEGIN

    SELECT

        COUNT(*) AS total_users,

        COALESCE(SUM(
            CASE WHEN u.status = 'ACTIVE'
            THEN 1 ELSE 0 END
        ), 0) AS active_users,

        COALESCE(SUM(
            CASE WHEN u.status = 'INACTIVE'
            THEN 1 ELSE 0 END
        ), 0) AS inactive_users,

        COALESCE(SUM(
            CASE WHEN u.status = 'LOCKED'
            THEN 1 ELSE 0 END
        ), 0) AS locked_users,

        (
            SELECT COUNT(*)
            FROM user_sessions s
            INNER JOIN users su
                ON su.id = s.user_id
            INNER JOIN personal_access_tokens t
                ON t.id = s.personal_access_token_id
            WHERE s.active_user_id = s.user_id
              AND s.logout_at IS NULL
              AND s.revoked_at IS NULL
              AND s.expires_at > CURRENT_TIMESTAMP
              AND (
                  t.expires_at IS NULL
                  OR t.expires_at > CURRENT_TIMESTAMP
              )
              AND su.deleted_at IS NULL
              AND su.status = 'ACTIVE'
        ) AS active_sessions,

        (
            SELECT COUNT(*)
            FROM user_sessions
        ) AS total_sessions,

        (
            SELECT COUNT(*)
            FROM audit_logs
            WHERE event = 'LOGIN_FAILED'
        ) AS failed_attempts

    FROM users u

    WHERE u.deleted_at IS NULL

    AND NOT EXISTS (
        SELECT 1
        FROM role_user ru
        INNER JOIN roles r
            ON r.id = ru.role_id
        WHERE ru.user_id = u.id
          AND r.name = 'ADMIN'
    );

END
PROCEDURE_BODY;

        DB::unprepared($procedure);
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'mysql') {
            return;
        }

        DB::unprepared(
            'DROP PROCEDURE IF EXISTS sp_dashboard_statistics'
        );
    }
};