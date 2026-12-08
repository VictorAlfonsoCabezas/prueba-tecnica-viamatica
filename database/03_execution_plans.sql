USE viamatica_db;

-- Búsqueda por nombre de usuario.
EXPLAIN
SELECT *
FROM users
WHERE username = 'Admin2026'
AND deleted_at IS NULL;

-- Búsqueda por correo.
EXPLAIN
SELECT *
FROM users
WHERE email = 'cperezl@mail.com'
AND deleted_at IS NULL;

-- Consulta utilizada para autenticación.
EXPLAIN
SELECT *
FROM users
WHERE (
    username = 'Admin2026'
    OR email = 'Admin2026'
)
AND deleted_at IS NULL
LIMIT 1;

-- Filtrado y paginación.
EXPLAIN
SELECT *
FROM users
WHERE status = 'ACTIVE'
AND deleted_at IS NULL
ORDER BY id DESC
LIMIT 10;

-- Búsqueda de sesión activa.
EXPLAIN
SELECT *
FROM user_sessions
WHERE active_user_id = 1;

-- Consulta de auditoría.
EXPLAIN
SELECT COUNT(*)
FROM audit_logs
WHERE event = 'LOGIN_FAILED';

-- Verificar procedimiento almacenado.
CALL sp_dashboard_statistics();