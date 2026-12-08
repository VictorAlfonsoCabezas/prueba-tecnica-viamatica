<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

/**
 * Controlador encargado de proporcionar
 * información para el panel administrativo.
 */
class DashboardController extends Controller
{
    /**
     * Inyección de dependencias.
     *
     * Laravel resolverá automáticamente
     * la instancia de DashboardService.
     */
    public function __construct(
        private DashboardService $dashboardService
    ) {
    }


    /**
     * Obtener estadísticas del Dashboard.
     *
     * Método HTTP: GET
     * Endpoint: /api/dashboard/statistics
     *
     * @return JsonResponse
     */
    public function statistics(): JsonResponse
    {
        /*
        |--------------------------------------------------------------------------
        | Validar autorización
        |--------------------------------------------------------------------------
        |
        | Reutilizamos la política de usuarios.
        | Solamente quienes pueden consultar el listado
        | podrán acceder a sus estadísticas.
        |
        */

        Gate::authorize('viewAny', User::class);


        /*
        |--------------------------------------------------------------------------
        | Obtener indicadores
        |--------------------------------------------------------------------------
        */

        $statistics = $this->dashboardService->getStatistics();


        /*
        |--------------------------------------------------------------------------
        | Retornar respuesta JSON
        |--------------------------------------------------------------------------
        */

        return response()->json([

            'data' => $statistics,

        ], 200);
    }
}