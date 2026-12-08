<?php

return [

    // Rutas del backend sobre las cuales
    // se aplicarán las políticas CORS.
    'paths' => ['api/*'],

    // Métodos HTTP permitidos para las peticiones.
    'allowed_methods' => [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
    ],

    // Orígenes autorizados para consumir nuestra API.
    // Permitimos el servidor de desarrollo de React.
    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],

    // No utilizaremos patrones adicionales de dominios.
    'allowed_origins_patterns' => [],

    // Encabezados HTTP permitidos.
    // Authorization permitirá enviar el token Bearer.
    'allowed_headers' => [
        'Accept',
        'Authorization',
        'Content-Type',
    ],

    // Encabezados adicionales que el navegador
    // podrá consultar desde JavaScript.
    'exposed_headers' => [],

    // Tiempo en segundos durante el cual el navegador
    // podrá almacenar el resultado de una petición preflight.
    'max_age' => 3600,

    // No utilizaremos cookies de autenticación.
    // Nuestra autenticación será mediante tokens Bearer.
    'supports_credentials' => false,

];