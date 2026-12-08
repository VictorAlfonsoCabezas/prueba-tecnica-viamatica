<?php

namespace Tests\Feature\Users;

use App\Models\Role;
use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserImportTest extends TestCase
{
    use RefreshDatabase;

    private const HEADER =
        'first_name,second_name,first_last_name,second_last_name,identification,birth_date,username,password';

    /**
     * Crear un usuario con el rol indicado.
     */
    private function createUser(string $roleName): User
    {
        // Garantizar que exista el rol de usuario común.
        Role::firstOrCreate(
            ['name' => 'USER'],
            [
                'description' => 'Usuario común',
                'is_active' => true,
            ]
        );

        $role = Role::firstOrCreate(
            ['name' => $roleName],
            [
                'description' => $roleName,
                'is_active' => true,
            ]
        );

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
     * Crear un archivo CSV temporal.
     */
    private function createCsv(array $rows): UploadedFile
    {
        $content = self::HEADER . "\n"
            . implode("\n", $rows);

        return UploadedFile::fake()->createWithContent(
            'usuarios.csv',
            $content
        );
    }

    /**
     * Enviar el archivo al endpoint de importación.
     */
    private function importCsv(
        string $token,
        UploadedFile $file
    ) {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)
            ->withHeader('Accept', 'application/json')
            ->post('/api/users/import', [
                'file' => $file,
            ]);
    }

    /**
     * 1. Un administrador puede importar usuarios.
     */
    public function test_admin_can_import_users(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $file = $this->createCsv([
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
            'Maria,Elena,Gomez,Vera,1723456789,1998-08-15,MariaGomez01,Prueba@2026',
        ]);

        $this->importCsv($token, $file)
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('imported', 2)
            ->assertJsonPath('failed', 0);

        $this->assertDatabaseHas('users', [
            'username' => 'JuanPiguave01',
        ]);

        $this->assertDatabaseHas('users', [
            'username' => 'MariaGomez01',
        ]);

        $this->assertDatabaseHas('persons', [
            'identification' => '1712345678',
        ]);

        $user = User::where(
            'username',
            'JuanPiguave01'
        )->firstOrFail();

        // Verificar la generación automática del correo.
        $this->assertSame(
            'jpiguavel@mail.com',
            $user->email
        );

        // Verificar que la contraseña esté cifrada.
        $this->assertTrue(
            Hash::check('Prueba@2026', $user->password)
        );

        // Verificar que tenga el rol de usuario común.
        $this->assertTrue($user->hasRole('USER'));

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $admin->id,
            'target_user_id' => $user->id,
            'event' => 'USER_CREATED',
            'result' => 'SUCCESS',
        ]);
    }

    /**
     * 2. Un usuario común no puede importar.
     */
    public function test_common_user_cannot_import(): void
    {
        $user = $this->createUser('USER');

        $token = $this->loginUser($user);

        $file = $this->createCsv([
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
        ]);

        $this->importCsv($token, $file)
            ->assertForbidden();

        $this->assertDatabaseMissing('users', [
            'username' => 'JuanPiguave01',
        ]);
    }

    /**
     * 3. La importación requiere autenticación.
     */
    public function test_import_requires_authentication(): void
    {
        $file = $this->createCsv([
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
        ]);

        $this->withHeader('Accept', 'application/json')
            ->post('/api/users/import', [
                'file' => $file,
            ])
            ->assertUnauthorized();
    }

    /**
     * 4. Validar registros incorrectos.
     */
    public function test_invalid_rows_are_rejected(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $file = $this->createCsv([
            'Juan,Carlos,Piguave,Loor,1111234567,1995-05-10,JuanPiguave01,Prueba@2026',
            'Maria,Elena,Gomez,Vera,1723456789,1998-08-15,maria,123',
        ]);

        $this->importCsv($token, $file)
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('imported', 0)
            ->assertJsonPath('failed', 2)
            ->assertJsonPath('errors.0.row', 2)
            ->assertJsonPath('errors.1.row', 3)
            ->assertJsonStructure([
                'errors' => [
                    '*' => [
                        'row',
                        'message',
                        'fields',
                    ],
                ],
            ]);

        $this->assertDatabaseMissing('users', [
            'username' => 'JuanPiguave01',
        ]);
    }

    /**
     * 5. Reprocesar el archivo no genera duplicados.
     */
    public function test_reprocessing_does_not_create_duplicates(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $rows = [
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
        ];

        // Primera importación.
        $this->importCsv(
            $token,
            $this->createCsv($rows)
        )
            ->assertOk()
            ->assertJsonPath('imported', 1);

        // Segunda importación del mismo contenido.
        $this->importCsv(
            $token,
            $this->createCsv($rows)
        )
            ->assertOk()
            ->assertJsonPath('imported', 0)
            ->assertJsonPath('failed', 1)
            ->assertJsonPath('errors.0.row', 2);

        $this->assertSame(
            1,
            User::where(
                'username',
                'JuanPiguave01'
            )->count()
        );

        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseCount('persons', 2);
    }

    /**
     * 6. Los registros válidos se guardan aunque
     * existan registros incorrectos.
     */
    public function test_partial_import_is_supported(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $file = $this->createCsv([
            'Juan,Carlos,Piguave,Loor,1712345678,1995-05-10,JuanPiguave01,Prueba@2026',
            'Maria,Elena,Gomez,Vera,1111234567,1998-08-15,MariaGomez01,Prueba@2026',
            'Pedro,Andres,Perez,Mora,1734567890,1992-03-20,PedroPerez01,Prueba@2026',
        ]);

        $this->importCsv($token, $file)
            ->assertOk()
            ->assertJsonPath('total', 3)
            ->assertJsonPath('imported', 2)
            ->assertJsonPath('failed', 1)
            ->assertJsonPath('errors.0.row', 3);

        $this->assertDatabaseHas('users', [
            'username' => 'JuanPiguave01',
        ]);

        $this->assertDatabaseHas('users', [
            'username' => 'PedroPerez01',
        ]);

        $this->assertDatabaseMissing('users', [
            'username' => 'MariaGomez01',
        ]);
    }

    /**
     * 7. Rechazar encabezados incorrectos.
     */
    public function test_invalid_headers_are_rejected(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $file = UploadedFile::fake()->createWithContent(
            'usuarios.csv',
            "nombre,apellido,correo\nJuan,Perez,juan@mail.com"
        );

        $this->importCsv($token, $file)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file']);
    }

    /**
     * 8. Rechazar filas con columnas incompletas.
     */
    public function test_incomplete_rows_are_rejected(): void
    {
        $admin = $this->createUser('ADMIN');

        $token = $this->loginUser($admin);

        $file = $this->createCsv([
            'Juan,Carlos,Piguave',
        ]);

        $this->importCsv($token, $file)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('imported', 0)
            ->assertJsonPath('failed', 1)
            ->assertJsonPath('errors.0.row', 2)
            ->assertJsonPath(
                'errors.0.message',
                'Cantidad de columnas incorrecta.'
            );
    }
}