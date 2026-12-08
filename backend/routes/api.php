<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\UserImportController;
use App\Http\Controllers\Api\MenuController;

/*
|--------------------------------------------------------------------------
| Rutas públicas
|--------------------------------------------------------------------------
|
| Estas rutas pueden ser consumidas sin necesidad
| de poseer un token de autenticación.
|
*/

// Iniciar sesión mediante correo electrónico o username.
//
// Limitar las peticiones a 10 por minuto por clave
// de limitación, normalmente la IP para usuarios anónimos,
// para reducir los intentos abusivos de autenticación.
Route::post('login', [AuthController::class, 'login'])
    ->middleware('throttle:10,1')
    ->name('auth.login');



// Solicitar recuperación de contraseña.
Route::post(
    'forgot-password',
    [PasswordResetController::class, 'forgot']
)
    ->middleware('throttle:5,1')
    ->name('password.email');

// Restablecer contraseña mediante token.
Route::post(
    'reset-password',
    [PasswordResetController::class, 'reset']
)
    ->middleware('throttle:5,1')
    ->name('password.reset');

/*
|--------------------------------------------------------------------------
| Rutas protegidas
|--------------------------------------------------------------------------
|
| Para acceder a estas rutas, el usuario debe:
|
| 1. Poseer un token válido de Laravel Sanctum.
| 2. Tener una cuenta habilitada.
| 3. Poseer una sesión activa y vigente.
| 4. Utilizar el token asociado a su sesión.
|
*/

Route::middleware([
    'auth:sanctum',
    'session.active',
])->group(function () {

    /*
    |--------------------------------------------------------------------------
    | Autenticación
    |--------------------------------------------------------------------------
    */

    // Cerrar la sesión del usuario autenticado.
    Route::post('logout', [AuthController::class, 'logout'])
        ->name('auth.logout');

    // Obtener los datos del usuario autenticado.
    Route::get('me', [AuthController::class, 'me'])
        ->name('auth.me');


    /*
    |--------------------------------------------------------------------------
    | Administración de usuarios
    |--------------------------------------------------------------------------
    */

    // Operaciones del CRUD de usuarios.
    // en los componentes implementados anteriormente.
    Route::apiResource('users', UserController::class);

    // Desbloquear una cuenta de usuario.
    Route::patch(
        'users/{user}/unlock',
        [UserController::class, 'unlock']
    )->name('users.unlock');

    Route::post('users/import', [
        UserImportController::class,
        'store'
    ])->name('users.import');


    // Obtener estadísticas del panel administrativo.
    Route::get(
        '/dashboard/statistics',
        [DashboardController::class, 'statistics']
    )->name('dashboard.statistics');

    // Obtener las opciones de menú autorizadas.
    Route::get('menu', [MenuController::class, 'index'])
        ->name('menu.index');
});
