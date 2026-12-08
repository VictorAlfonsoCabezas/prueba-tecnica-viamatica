<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Crear o actualizar el rol administrador.
        Role::updateOrCreate(
            ['name' => 'ADMIN'],
            [
                'description' => 'Administrador del sistema',
                'is_active' => true,
            ]
        );

        // Crear o actualizar el rol usuario común.
        Role::updateOrCreate(
            ['name' => 'USER'],
            [
                'description' => 'Usuario común del sistema',
                'is_active' => true,
            ]
        );
    }
}
