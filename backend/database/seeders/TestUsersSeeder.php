<?php

namespace Database\Seeders;

// Modelos necesarios para generar los usuarios.
use App\Models\User;
use App\Models\Person;
use App\Models\Role;

// Servicio encargado de generar correos electrónicos.
use App\Services\EmailGeneratorService;

// Clases proporcionadas por Laravel.
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TestUsersSeeder extends Seeder
{
    /**
     * Cantidad de usuarios que vamos a generar.
     */
    private const TOTAL_USERS = 25;

    /**
     * Ejecutar el seeder de usuarios de prueba.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | 1. Validar el ambiente de ejecución
        |--------------------------------------------------------------------------
        |
        | Evitamos generar cuentas ficticias en producción.
        |
        */

        if (!app()->environment('local', 'testing')) {

            $this->command?->warn(
                'Este seeder solo puede ejecutarse en local o testing.'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | 2. Obtener el rol de usuario común
        |--------------------------------------------------------------------------
        |
        | Todos los usuarios generados tendrán el rol USER.
        | No vamos a generar administradores adicionales.
        |
        */

        $role = Role::where('name', 'USER')
            ->where('is_active', true)
            ->firstOrFail();


        /*
        |--------------------------------------------------------------------------
        | 3. Obtener el servicio generador de correos
        |--------------------------------------------------------------------------
        |
        | Reutilizamos el servicio que desarrollamos
        | anteriormente para generar correos únicos.
        |
        */

        $emailGenerator = app(EmailGeneratorService::class);


        /*
        |--------------------------------------------------------------------------
        | 4. Inicializar contadores
        |--------------------------------------------------------------------------
        */

        $created = 0;

        $skipped = 0;


        /*
        |--------------------------------------------------------------------------
        | 5. Ejecutar una transacción
        |--------------------------------------------------------------------------
        |
        | Si ocurre un error durante la generación,
        | Laravel revertirá las operaciones realizadas.
        |
        */

        DB::transaction(function () use (
            $role,
            $emailGenerator,
            &$created,
            &$skipped
        ) {

            for ($i = 1; $i <= self::TOTAL_USERS; $i++) {

                /*
                |--------------------------------------------------
                | 5.1. Generar un nombre de usuario identificable
                |--------------------------------------------------
                |
                | Ejemplos:
                |
                | TestUser00001
                | TestUser00002
                | TestUser00003
                |
                | Cada nombre contiene 13 caracteres.
                |
                */

                $username = 'TestUser' . str_pad(
                    (string) $i,
                    5,
                    '0',
                    STR_PAD_LEFT
                );


                /*
                |--------------------------------------------------
                | 5.2. Verificar si el usuario ya existe
                |--------------------------------------------------
                |
                | Incluimos usuarios eliminados lógicamente
                | para evitar duplicar nombres de usuario.
                |
                */

                $exists = User::withTrashed()
                    ->where('username', $username)
                    ->exists();

                if ($exists) {

                    $skipped++;

                    continue;
                }


                /*
                |--------------------------------------------------
                | 5.3. Generar los datos personales
                |--------------------------------------------------
                |
                | Reutilizamos PersonFactory para crear
                | una persona con información ficticia.
                |
                */

                $person = Person::factory()->create();


                /*
                |--------------------------------------------------
                | 5.4. Generar el correo electrónico
                |--------------------------------------------------
                |
                | Utilizamos nuestro servicio de generación
                | automática de correos electrónicos.
                |
                */

                $email = $emailGenerator->generate(

                    $person->first_name,

                    $person->first_last_name,

                    $person->second_last_name

                );


                /*
                |--------------------------------------------------
                | 5.5. Preparar la factory del usuario
                |--------------------------------------------------
                */

                $factory = User::factory();


                /*
                |--------------------------------------------------
                | 5.6. Distribuir los estados
                |--------------------------------------------------
                |
                | Usuarios 01 al 15: activos.
                | Usuarios 16 al 20: inactivos.
                | Usuarios 21 al 25: bloqueados.
                |
                */

                if ($i >= 21) {

                    // Configurar una cuenta bloqueada.
                    $factory = $factory->locked();

                } elseif ($i >= 16) {

                    // Configurar una cuenta inactiva.
                    $factory = $factory->inactive();

                }


                /*
                |--------------------------------------------------
                | 5.7. Crear el usuario
                |--------------------------------------------------
                |
                | Sobrescribimos algunos valores de la factory
                | para utilizar nuestra persona y correo.
                |
                | La contraseña y los estados restantes
                | serán administrados por UserFactory.
                |
                */

                $user = $factory->create([

                    'person_id' => $person->id,

                    'name' => $person->full_name,

                    'username' => $username,

                    'email' => $email,

                ]);


                /*
                |--------------------------------------------------
                | 5.8. Asignar el rol USER
                |--------------------------------------------------
                |
                | Laravel registra la relación en la
                | tabla intermedia de usuarios y roles.
                |
                */

                $user->roles()->sync([
                    $role->id,
                ]);


                /*
                |--------------------------------------------------
                | 5.9. Incrementar el contador
                |--------------------------------------------------
                */

                $created++;

            }

        });


        /*
        |--------------------------------------------------------------------------
        | 6. Mostrar el resultado
        |--------------------------------------------------------------------------
        */

        $this->command?->info(
            "Usuarios creados: {$created}"
        );

        $this->command?->info(
            "Usuarios omitidos por existir previamente: {$skipped}"
        );

        $this->command?->info(
            'Generación de usuarios de prueba finalizada.'
        );

    }
}