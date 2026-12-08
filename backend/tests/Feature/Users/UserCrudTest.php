<?php

namespace Tests\Feature\Users;

use App\Models\User;
use App\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\QueryException;
use Database\Factories\UserFactory;
use Tests\TestCase;

class UserCrudTest extends TestCase
{
    use RefreshDatabase;

    // Crear los roles necesarios para las pruebas.
    protected function setUp(): void
    {
        parent::setUp();

        foreach (['ADMIN', 'USER'] as $name) {

            Role::create([
                'name' => $name,
                'description' => $name,
                'is_active' => true,
            ]);
        }
    }

    // Crear un usuario con un rol específico.
    private function createUser(string $role = 'USER'): User
    {
        $user = User::factory()->create();

        $user->roles()->attach(
            Role::where('name', $role)->firstOrFail()->id
        );

        return $user;
    }

    // Autenticar mediante el endpoint real.
    private function authenticate(User $user): void
    {
        $this->app['auth']->forgetGuards();

        $response = $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => UserFactory::DEFAULT_PASSWORD,
        ])->assertOk();

        $this->app['auth']->forgetGuards();

        $this->withToken(
            $response->json('data.token')
        );
    }

    // Datos válidos para registrar un usuario.
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'first_name' => 'Juan',
            'second_name' => 'Carlos',
            'first_last_name' => 'Piguave',
            'second_last_name' => 'Loor',
            'identification' => '1712345678',
            'birth_date' => '1995-05-10',
            'username' => 'JuanPiguave01',
            'password' => 'Prueba@2026',
            'password_confirmation' => 'Prueba@2026',
        ], $overrides);
    }

    // El administrador puede listar usuarios comunes.
    public function test_admin_can_list_users(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = $this->createUser();

        $this->authenticate($admin);

        $this->getJson('/api/users')
            ->assertOk()
            ->assertJsonFragment([
                'id' => $user->id,
                'username' => $user->username,
            ])
            ->assertJsonMissing([
                'username' => $admin->username,
            ]);
    }

    // El usuario común no puede listar usuarios.
    public function test_common_user_cannot_list_users(): void
    {
        $this->authenticate($this->createUser());

        $this->getJson('/api/users')
            ->assertForbidden();
    }

    // El administrador puede registrar usuarios.
    public function test_admin_can_create_user(): void
    {
        $this->authenticate(
            $this->createUser('ADMIN')
        );

        $this->postJson('/api/users', $this->payload())
            ->assertCreated()
            ->assertJsonPath(
                'data.email',
                'jpiguavel@mail.com'
            );

        $user = User::where(
            'username',
            'JuanPiguave01'
        )->firstOrFail();

        $this->assertTrue(
            Hash::check('Prueba@2026', $user->password)
        );

        $this->assertTrue($user->hasRole('USER'));
    }

    // Un usuario común no puede crear cuentas.
    public function test_common_user_cannot_create_users(): void
    {
        $this->authenticate($this->createUser());

        $this->postJson('/api/users', $this->payload())
            ->assertForbidden();
    }

    // El usuario puede consultar su propia información.
    public function test_user_can_view_own_profile(): void
    {
        $user = $this->createUser();

        $this->authenticate($user);

        $this->getJson("/api/users/{$user->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    // Un usuario no puede consultar otras cuentas.
    public function test_user_cannot_view_another_user(): void
    {
        $user = $this->createUser();

        $other = $this->createUser();

        $this->authenticate($user);

        $this->getJson("/api/users/{$other->id}")
            ->assertForbidden();
    }

    // El administrador puede editar usuarios comunes.
    public function test_admin_can_update_common_user(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = $this->createUser();

        $this->authenticate($admin);

        $this->putJson("/api/users/{$user->id}", [
            'first_name' => 'Pedro',
        ])
            ->assertOk()
            ->assertJsonPath(
                'data.person.first_name',
                'Pedro'
            );
    }

    // El usuario puede editar sus propios datos.
    public function test_user_can_update_own_profile(): void
    {
        $user = $this->createUser();

        $this->authenticate($user);

        $this->putJson("/api/users/{$user->id}", [
            'first_name' => 'Andres',
        ])
            ->assertOk()
            ->assertJsonPath(
                'data.person.first_name',
                'Andres'
            );
    }

    // El usuario no puede modificar otras cuentas.
    public function test_user_cannot_update_another_user(): void
    {
        $user = $this->createUser();

        $other = $this->createUser();

        $this->authenticate($user);

        $this->putJson("/api/users/{$other->id}", [
            'first_name' => 'Pedro',
        ])->assertForbidden();
    }

    // El usuario no puede elevar sus privilegios.
    public function test_user_cannot_change_own_role(): void
    {
        $user = $this->createUser();

        $this->authenticate($user);

        $this->putJson("/api/users/{$user->id}", [
            'role' => 'ADMIN',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['role']);

        $this->assertFalse(
            $user->fresh()->isAdmin()
        );
    }

    // Proteger los campos restringidos del perfil.
    public function test_user_cannot_change_restricted_fields(): void
    {
        $user = $this->createUser();

        $this->authenticate($user);

        $this->putJson("/api/users/{$user->id}", [
            'username' => 'NuevoUsuario01',
            'identification' => '1723456789',
            'email' => 'otro@mail.com',
            'status' => 'INACTIVE',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'username',
                'identification',
                'email',
                'status',
            ]);
    }

    // Un administrador no puede editar otro administrador.
    public function test_admin_cannot_update_another_admin(): void
    {
        $admin = $this->createUser('ADMIN');

        $other = $this->createUser('ADMIN');

        $this->authenticate($admin);

        $this->putJson("/api/users/{$other->id}", [
            'first_name' => 'Pedro',
        ])->assertForbidden();
    }

    // El administrador puede eliminar usuarios comunes.
    public function test_admin_can_soft_delete_user(): void
    {
        $admin = $this->createUser('ADMIN');

        $user = $this->createUser();

        $this->authenticate($admin);

        $this->deleteJson("/api/users/{$user->id}")
            ->assertOk();

        $this->assertSoftDeleted('users', [
            'id' => $user->id,
        ]);
    }

    // El usuario común no puede eliminar cuentas.
    public function test_common_user_cannot_delete_users(): void
    {
        $user = $this->createUser();

        $other = $this->createUser();

        $this->authenticate($user);

        $this->deleteJson("/api/users/{$other->id}")
            ->assertForbidden();
    }

    // Un administrador no puede eliminar otro administrador.
    public function test_admin_cannot_delete_another_admin(): void
    {
        $admin = $this->createUser('ADMIN');

        $other = $this->createUser('ADMIN');

        $this->authenticate($admin);

        $this->deleteJson("/api/users/{$other->id}")
            ->assertForbidden();
    }

    // Rechazar identificaciones duplicadas.
    public function test_duplicate_identification_is_rejected(): void
    {
        $this->authenticate(
            $this->createUser('ADMIN')
        );

        $this->postJson('/api/users', $this->payload())
            ->assertCreated();

        $this->postJson('/api/users', $this->payload([
            'username' => 'JuanPiguave02',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'identification',
            ]);
    }

    // Rechazar nombres de usuario duplicados.
    public function test_duplicate_username_is_rejected(): void
    {
        $this->authenticate(
            $this->createUser('ADMIN')
        );

        $this->postJson('/api/users', $this->payload())
            ->assertCreated();

        $this->postJson('/api/users', $this->payload([
            'identification' => '1723456789',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'username',
            ]);
    }

    // Generar un sufijo cuando el correo ya existe.
    public function test_duplicate_email_gets_numeric_suffix(): void
    {
        $this->authenticate(
            $this->createUser('ADMIN')
        );

        $this->postJson('/api/users', $this->payload())
            ->assertCreated()
            ->assertJsonPath(
                'data.email',
                'jpiguavel@mail.com'
            );

        $this->postJson('/api/users', $this->payload([
            'identification' => '1723456789',
            'username' => 'JuanPiguave02',
        ]))
            ->assertCreated()
            ->assertJsonPath(
                'data.email',
                'jpiguavel1@mail.com'
            );
    }

    // La base de datos impide dos cuentas por persona.
    public function test_person_cannot_have_two_accounts(): void
    {
        $user = $this->createUser();

        $this->expectException(QueryException::class);

        User::factory()->create([
            'person_id' => $user->person_id,
        ]);
    }

    // Impedir acceso sin autenticación.
    public function test_crud_requires_authentication(): void
    {
        $this->getJson('/api/users')
            ->assertUnauthorized();

        $this->postJson('/api/users', $this->payload())
            ->assertUnauthorized();
    }
}