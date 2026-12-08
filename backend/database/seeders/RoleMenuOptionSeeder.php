<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\MenuOption;
use Illuminate\Database\Seeder;

class RoleMenuOptionSeeder extends Seeder
{
    public function run(): void
    {
        // Obtener los roles previamente creados.
        $admin = Role::where('name', 'ADMIN')
            ->firstOrFail();

        $user = Role::where('name', 'USER')
            ->firstOrFail();

        // Opciones permitidas para el administrador.
        $adminOptions = MenuOption::whereIn('code', [
            'HOME',
            'DASHBOARD',
            'USERS',
            'IMPORT',
            'AUDIT',
            'PROFILE',
        ])->pluck('id')->toArray();

        // Opciones permitidas para el usuario común.
        $userOptions = MenuOption::whereIn('code', [
            'HOME',
            'PROFILE',
        ])->pluck('id')->toArray();

        // Sincronizar las opciones de cada rol.
        $admin->menuOptions()->sync($adminOptions);

        $user->menuOptions()->sync($userOptions);
    }
}
