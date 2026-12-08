<?php

namespace Database\Seeders;

use App\Models\Person;
use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Evita crear cuentas de demostración en producción.
        if (!app()->environment('local', 'testing')) {
            return;
        }

        // Definir los usuarios de prueba.
        $accounts = [
            [
                'person' => [
                    'first_name' => 'Carlos',
                    'second_name' => 'Andrés',
                    'first_last_name' => 'Pérez',
                    'second_last_name' => 'López',
                    'identification' => '0901234567',
                    'birth_date' => '1990-05-15',
                ],
                'username' => 'Admin2026',
                'email' => 'cperezl@mail.com',
                'role' => 'ADMIN',
            ],
            [
                'person' => [
                    'first_name' => 'María',
                    'second_name' => 'Elena',
                    'first_last_name' => 'Torres',
                    'second_last_name' => 'Ruiz',
                    'identification' => '1702345678',
                    'birth_date' => '1992-08-20',
                ],
                'username' => 'Admin2027',
                'email' => 'mtorresr@mail.com',
                'role' => 'ADMIN',
            ],
            [
                'person' => [
                    'first_name' => 'Juan',
                    'second_name' => 'Alberto',
                    'first_last_name' => 'Piguave',
                    'second_last_name' => 'Loor',
                    'identification' => '1203574901',
                    'birth_date' => '1995-03-10',
                ],
                'username' => 'Usuario2026',
                'email' => 'jpiguavel@mail.com',
                'role' => 'USER',
            ],
        ];

        // Ejecuta todas las operaciones en una transacción.
        DB::transaction(function () use ($accounts) {

            foreach ($accounts as $account) {

                // Buscar o crear la persona.
                $person = Person::withTrashed()
                    ->firstOrCreate(
                        [
                            'identification' =>
                                $account['person']['identification'],
                        ],
                        $account['person']
                    );

                // No recuperar personas eliminadas automáticamente.
                if ($person->trashed()) {
                    continue;
                }

                // Buscar o crear la cuenta de usuario.
                $user = User::withTrashed()
                    ->firstOrCreate(
                        ['person_id' => $person->id],
                        [
                            'name' => $person->full_name,
                            'username' => $account['username'],
                            'email' => $account['email'],
                            'password' => Hash::make('Prueba@2026'),
                        ]
                    );

                // No modificar cuentas eliminadas.
                if ($user->trashed()) {
                    continue;
                }

                // Asignar el rol únicamente a cuentas nuevas.
                if ($user->wasRecentlyCreated) {

                    $role = Role::where(
                        'name',
                        $account['role']
                    )->firstOrFail();

                    $user->roles()->sync([$role->id]);
                }
            }
        });
    }
}
