<?php

namespace App\Services;

use App\Models\MenuOption;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class MenuService
{
    /**
     * Obtener las opciones de menú autorizadas
     * para el usuario autenticado.
     */
    public function getMenu(User $user): Collection
    {
        return MenuOption::query()

            // Consultar únicamente opciones habilitadas.
            ->where('menu_options.is_active', true)

            // Verificar los roles asociados al menú.
            ->whereHas('roles', function (Builder $query) use ($user) {

                // El rol debe encontrarse habilitado.
                $query->where('roles.is_active', true)

                    // El usuario debe pertenecer al rol.
                    ->whereHas('users', function (Builder $query) use ($user) {

                        $query->where('users.id', $user->id);

                    });

            })

            // Ordenar las opciones de navegación.
            ->orderBy('menu_options.sort_order')
            ->orderBy('menu_options.id')

            // Retornar únicamente los campos necesarios.
            ->get([
                'menu_options.id',
                'menu_options.code',
                'menu_options.name',
                'menu_options.path',
                'menu_options.icon',
                'menu_options.sort_order',
            ]);
    }
}