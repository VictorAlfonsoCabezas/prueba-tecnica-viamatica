<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MenuService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    /**
     * Inyección del servicio de menú.
     */
    public function __construct(
        private MenuService $menuService
    ) {}

    /**
     * Obtener el menú del usuario autenticado.
     */
    public function index(Request $request): JsonResponse
    {
        // Obtener el usuario mediante Sanctum.
        $user = $request->user();

        // Consultar sus opciones autorizadas.
        $menu = $this->menuService->getMenu($user);

        // Retornar una respuesta JSON consistente.
        return response()->json([
            'data' => $menu,
        ], 200);
    }
}