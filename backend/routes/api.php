
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UserController;

// Rutas protegidas mediante Laravel Sanctum.
Route::middleware('auth:sanctum')->group(function () {
    // CRUD de usuarios. -- operaciones del CRUD. 
    Route::apiResource('users', UserController::class);
});
