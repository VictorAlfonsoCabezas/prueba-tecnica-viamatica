<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Models\Role;
use App\Models\MenuOption;
use Database\Factories\UserFactory;
use Database\Seeders\RoleSeeder;
use Database\Seeders\MenuOptionSeeder;
use Database\Seeders\RoleMenuOptionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MenuTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Preparar los roles y opciones de menú.
     */
    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([
            RoleSeeder::class,
            MenuOptionSeeder::class,
            RoleMenuOptionSeeder::class,
        ]);
    }

    /**
     * Crear un usuario con el rol indicado.
     */
    private function createUser(string $roleName): User
    {
        $role = Role::where('name', $roleName)
            ->firstOrFail();

        $user = User::factory()->create();

        $user->roles()->attach($role->id);

        return $user;
    }

    /**
     * Obtener un token mediante el login real.
     */
    private function loginUser(User $user): string
    {
        $this->app['auth']->forgetGuards();

        return $this->postJson('/api/login', [
            'login' => $user->username,
            'password' => UserFactory::DEFAULT_PASSWORD,
        ])->assertOk()->json('data.token');
    }

    /**
     * Consultar el menú utilizando un token válido.
     */
    private function getMenu(User $user)
    {
        $token = $this->loginUser($user);

        $this->app['auth']->forgetGuards();

        return $this->withToken($token)
            ->getJson('/api/menu');
    }

    /**
     * El administrador recibe todas sus opciones.
     */
    public function test_admin_receives_authorized_menu(): void
    {
        $admin = $this->createUser('ADMIN');

        $response = $this->getMenu($admin);

        $response->assertOk()
            ->assertJsonCount(6, 'data');

        $codes = collect($response->json('data'))
            ->pluck('code')
            ->all();

        $this->assertSame([
            'HOME',
            'DASHBOARD',
            'USERS',
            'IMPORT',
            'AUDIT',
            'PROFILE',
        ], $codes);
    }

    /**
     * El usuario común recibe únicamente
     * las opciones correspondientes a su rol.
     */
    public function test_common_user_receives_authorized_menu(): void
    {
        $user = $this->createUser('USER');

        $response = $this->getMenu($user);

        $response->assertOk()
            ->assertJsonCount(2, 'data');

        $codes = collect($response->json('data'))
            ->pluck('code')
            ->all();

        $this->assertSame([
            'HOME',
            'PROFILE',
        ], $codes);
    }

    /**
     * Las opciones deshabilitadas no deben aparecer.
     */
    public function test_inactive_menu_options_are_excluded(): void
    {
        $admin = $this->createUser('ADMIN');

        MenuOption::where('code', 'USERS')
            ->update([
                'is_active' => false,
            ]);

        $this->getMenu($admin)
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonMissing([
                'code' => 'USERS',
            ]);
    }

    /**
     * Los roles deshabilitados no otorgan
     * permisos sobre las opciones del menú.
     */
    public function test_inactive_roles_are_excluded(): void
    {
        $user = $this->createUser('USER');

        Role::where('name', 'USER')
            ->update([
                'is_active' => false,
            ]);

        $this->getMenu($user)
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    /**
     * Un usuario sin roles no recibe opciones.
     */
    public function test_user_without_roles_receives_empty_menu(): void
    {
        $user = User::factory()->create();

        $this->getMenu($user)
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    /**
     * Las opciones compartidas entre varios
     * roles no deben aparecer duplicadas.
     */
    public function test_menu_options_are_not_duplicated(): void
    {
        $admin = $this->createUser('ADMIN');

        $userRole = Role::where('name', 'USER')
            ->firstOrFail();

        $admin->roles()->attach($userRole->id);

        $response = $this->getMenu($admin);

        $response->assertOk()
            ->assertJsonCount(6, 'data');

        $codes = collect($response->json('data'))
            ->pluck('code');

        $this->assertCount(
            6,
            $codes->unique()
        );
    }

    /**
     * Las opciones deben respetar el orden
     * establecido en la base de datos.
     */
    public function test_menu_respects_sort_order(): void
    {
        $admin = $this->createUser('ADMIN');

        MenuOption::where('code', 'PROFILE')
            ->update([
                'sort_order' => 0,
            ]);

        $this->getMenu($admin)
            ->assertOk()
            ->assertJsonPath('data.0.code', 'PROFILE')
            ->assertJsonPath('data.1.code', 'HOME');
    }

    /**
     * El endpoint requiere autenticación.
     */
    public function test_menu_requires_authentication(): void
    {
        $this->getJson('/api/menu')
            ->assertUnauthorized();
    }
}