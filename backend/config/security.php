<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Configuración de seguridad
    |--------------------------------------------------------------------------
    |
    | Centraliza los parámetros utilizados por los servicios
    | de autenticación y gestión de sesiones.
    |
    */

    // Duración máxima de una sesión en minutos.
    'session_lifetime' => (int) env(
        'AUTH_SESSION_LIFETIME',
        60
    ),

    // Número máximo de intentos fallidos consecutivos.
    'max_failed_attempts' => (int) env(
        'AUTH_MAX_FAILED_ATTEMPTS',
        3
    ),

];