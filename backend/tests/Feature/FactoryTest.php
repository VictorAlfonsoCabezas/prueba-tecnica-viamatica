<?php

namespace Tests\Feature;

use App\Models\Person;
use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class FactoryTest extends TestCase
{
    // Preparar y aislar la base de datos de pruebas.
    use RefreshDatabase;

    /**
     * Verificar que se pueda generar una persona.
     */
    public function test_person_factory_creates_a_person(): void
    {
        // 1. Generar una persona de prueba.
        $person = Person::factory()->create();

        // 2. Verificar que el registro exista.
        $this->assertDatabaseHas('persons', [

            'id' => $person->id,

            'identification' => $person->identification,

        ]);

        // 3. Verificar la longitud de la identificación.
        $this->assertSame(
            10,
            strlen($person->identification)
        );

        // 4. Verificar que la identificación sea numérica.
        $this->assertMatchesRegularExpression(
            '/^[0-9]{10}$/',
            $person->identification
        );
    }

    /**
     * Verificar que se pueda generar una persona
     * sin nombres secundarios.
     */
    public function test_person_can_have_optional_names(): void
    {
        // Generar una persona sin campos secundarios.
        $person = Person::factory()
            ->withoutSecondaryNames()
            ->create();

        // Verificar que los campos sean opcionales.
        $this->assertNull($person->second_name);

        $this->assertNull($person->second_last_name);

        // Verificar la generación del nombre completo.
        $this->assertSame(
            $person->first_name . ' ' .
                $person->first_last_name,
            $person->full_name
        );
    }

    /**
     * Verificar la creación de un usuario habilitado
     * con su respectiva persona asociada.
     */
    public function test_user_factory_creates_an_active_user(): void
    {
        // 1. Generar un usuario de prueba.
        $user = User::factory()->create();

        // 2. Verificar la existencia del usuario.
        $this->assertDatabaseHas('users', [

            'id' => $user->id,

            'person_id' => $user->person_id,

            'status' => User::STATUS_ACTIVE,

        ]);

        // 3. Verificar que exista la persona relacionada.
        $this->assertNotNull($user->person);

        // 4. Verificar la relación entre ambas entidades.
        $this->assertSame(
            $user->person_id,
            $user->person->id
        );

        // 5. Verificar la consistencia del nombre.
        $this->assertSame(
            $user->person->full_name,
            $user->name
        );

        // 6. Verificar el estado inicial de seguridad.
        $this->assertSame(0, $user->failed_attempts);

        $this->assertNull($user->locked_at);

        $this->assertNull($user->last_login_at);

        // 7. Verificar que la contraseña esté almacenada
        // mediante un hash válido.
        $this->assertTrue(
            Hash::check(
                UserFactory::DEFAULT_PASSWORD,
                $user->password
            )
        );

        // 8. Verificar que no se almacene en texto plano.
        $this->assertNotSame(
            UserFactory::DEFAULT_PASSWORD,
            $user->password
        );
    }

    /**
     * Verificar la creación de un usuario bloqueado.
     */
    public function test_user_factory_creates_a_locked_user(): void
    {
        // Generar una cuenta bloqueada.
        $user = User::factory()
            ->locked()
            ->create();

        // Verificar los datos de seguridad.
        $this->assertSame(
            User::STATUS_LOCKED,
            $user->status
        );

        $this->assertSame(3, $user->failed_attempts);

        $this->assertNotNull($user->locked_at);

        $this->assertTrue($user->isLocked());

        $this->assertFalse($user->isActive());
    }

    /**
     * Verificar la creación de un usuario inactivo.
     */
    public function test_user_factory_creates_an_inactive_user(): void
    {
        // Generar una cuenta deshabilitada.
        $user = User::factory()
            ->inactive()
            ->create();

        // Verificar el estado administrativo.
        $this->assertSame(
            User::STATUS_INACTIVE,
            $user->status
        );

        $this->assertSame(0, $user->failed_attempts);

        $this->assertNull($user->locked_at);

        $this->assertFalse($user->isActive());
    }

    /**
     * Verificar la generación de usuarios con
     * intentos fallidos previamente registrados.
     */
    public function test_user_factory_sets_failed_attempts(): void
    {
        // Generar una cuenta con dos intentos fallidos.
        $user = User::factory()
            ->withFailedAttempts(2)
            ->create();

        // Verificar el contador de intentos.
        $this->assertSame(2, $user->failed_attempts);

        // La cuenta todavía debe estar habilitada.
        $this->assertTrue($user->isActive());

        $this->assertNull($user->locked_at);
    }

    /**
     * Verificar la generación de usuarios
     * con correo electrónico no verificado.
     */
    public function test_user_factory_creates_an_unverified_user(): void
    {
        // Generar un usuario sin verificar su correo.
        $user = User::factory()
            ->unverified()
            ->create();

        // Verificar que la fecha no esté registrada.
        $this->assertNull($user->email_verified_at);
    }

    /**
     * Verificar que se puedan generar varios usuarios
     * sin duplicar sus campos únicos.
     */
    public function test_factory_creates_multiple_unique_users(): void
    {
        // Generar cinco usuarios independientes.
        $users = User::factory()
            ->count(5)
            ->create();

        // Verificar la cantidad de registros generados.
        $this->assertCount(5, $users);

        $this->assertDatabaseCount('users', 5);

        $this->assertDatabaseCount('persons', 5);

        // Verificar que los nombres de usuario sean únicos.
        $this->assertCount(
            5,
            $users->pluck('username')->unique()
        );

        // Verificar que los correos sean únicos.
        $this->assertCount(
            5,
            $users->pluck('email')->unique()
        );

        // Verificar que cada usuario tenga su propia persona.
        $this->assertCount(
            5,
            $users->pluck('person_id')->unique()
        );

        // Verificar que las identificaciones sean únicas.
        $this->assertCount(
            5,
            Person::pluck('identification')->unique()
        );
    }
}
