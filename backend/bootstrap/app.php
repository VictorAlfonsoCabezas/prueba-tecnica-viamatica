<?php

use App\Http\Middleware\EnsureActiveSession;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Auth\AuthenticationException;

return Application::configure(
    basePath: dirname(__DIR__)
)
    // Configuración de rutas.
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )

    // Configuración de middlewares.
    ->withMiddleware(function (Middleware $middleware): void {

        $middleware->alias([
            'session.active' => EnsureActiveSession::class,
        ]);

        // Evitar redirecciones de autenticación en la API.
        $middleware->redirectGuestsTo(
            function (Request $request) {

                return $request->is('api/*')
                    ? null
                    : rtrim(config('app.frontend_url'), '/') . '/login';
            }
        );
    })

    // Manejo centralizado de excepciones.
    ->withExceptions(function (Exceptions $exceptions): void {

        // Las rutas API siempre retornan JSON.
        $exceptions->shouldRenderJsonWhen(
            function (Request $request, \Throwable $exception) {

                return $request->is('api/*')
                    || $request->expectsJson();
            }
        );

        // Respuesta para usuarios no autenticados.
        $exceptions->render(
            function (
                AuthenticationException $exception,
                Request $request
            ) {

                if ($request->is('api/*')) {

                    return response()->json([
                        'message' => 'Unauthenticated.',
                    ], 401);
                }
            }
        );
    })

    ->create();