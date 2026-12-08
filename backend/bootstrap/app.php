<?php

use App\Http\Middleware\EnsureActiveSession;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(
    basePath: dirname(__DIR__)
)
    // Configuración de las rutas de la aplicación.
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )

    // Configuración de los middlewares.
    ->withMiddleware(function (Middleware $middleware): void {

        // Registrar los alias de los middlewares
        // personalizados de nuestra aplicación.
        $middleware->alias([

            // Validar que el usuario autenticado
            // posea una sesión activa y vigente.
            'session.active' => EnsureActiveSession::class,

        ]);
    })

    // Configuración del manejo de excepciones.
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })

    ->create();
