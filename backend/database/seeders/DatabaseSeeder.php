<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Ejecutar los Seeders respetando sus dependencias.
        $this->call([
            RoleSeeder::class,
            MenuOptionSeeder::class,
            RoleMenuOptionSeeder::class,
            UserSeeder::class,
        ]);
    }
}
