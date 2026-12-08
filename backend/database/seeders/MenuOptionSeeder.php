<?php

namespace Database\Seeders;

use App\Models\MenuOption;
use Illuminate\Database\Seeder;

class MenuOptionSeeder extends Seeder
{
    public function run(): void
    {
        // Definir las opciones de navegación.
        $options = [
            [
                'code' => 'HOME',
                'name' => 'Bienvenida',
                'path' => '/home',
                'icon' => 'house',
                'sort_order' => 1,
            ],
            [
                'code' => 'DASHBOARD',
                'name' => 'Dashboard',
                'path' => '/dashboard',
                'icon' => 'speedometer2',
                'sort_order' => 2,
            ],
            [
                'code' => 'USERS',
                'name' => 'Usuarios',
                'path' => '/users',
                'icon' => 'people',
                'sort_order' => 3,
            ],
            [
                'code' => 'IMPORT',
                'name' => 'Carga masiva',
                'path' => '/users/import',
                'icon' => 'upload',
                'sort_order' => 4,
            ],
            [
                'code' => 'AUDIT',
                'name' => 'Auditoría',
                'path' => '/audit',
                'icon' => 'journal-text',
                'sort_order' => 5,
            ],
            [
                'code' => 'PROFILE',
                'name' => 'Mi perfil',
                'path' => '/profile',
                'icon' => 'person-circle',
                'sort_order' => 6,
            ],
        ];

        // Recorrer todas las opciones.
        foreach ($options as $option) {

            // Crear o actualizar utilizando el código único.
            MenuOption::updateOrCreate(
                ['code' => $option['code']],
                array_merge($option, [
                    'is_active' => true,
                ])
            );
        }
    }
}
