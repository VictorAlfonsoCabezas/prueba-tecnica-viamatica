<?php

namespace Database\Factories;

use App\Models\Person;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Modelo asociado a la factory.
     */
    protected $model = User::class;

    /**
     * Almacenar temporalmente el hash de la contraseña
     * para evitar generarlo repetidamente.
     */
    protected static ?string $password;

    /**
     * Contraseña predeterminada utilizada exclusivamente
     * para los usuarios generados durante las pruebas.
     */
    public const DEFAULT_PASSWORD = 'Prueba@2026';

    /**
     * Definir los datos predeterminados de un usuario.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [

            // Crear automáticamente la persona asociada.
            'person_id' => Person::factory(),

            // Obtener el nombre completo de la persona
            // relacionada con la cuenta de usuario.
            'name' => function (array $attributes) {

                return Person::findOrFail(
                    $attributes['person_id']
                )->full_name;
            },

            // Generar un nombre de usuario alfanumérico
            // único de 13 caracteres.
            'username' => 'Usuario' . fake()
                ->unique()
                ->numerify('######'),

            // Generar un correo electrónico ficticio y único.
            'email' => fake()->unique()->safeEmail(),

            // Establecer el correo como verificado.
            'email_verified_at' => now(),

            // Cifrar mediante hash la contraseña de pruebas.
            // Reutilizar el hash durante la ejecución.
            'password' => static::$password ??=
                Hash::make(self::DEFAULT_PASSWORD),

            // Generar el token utilizado por Laravel
            // para la funcionalidad de recordar sesión.
            'remember_token' => Str::random(10),

            // Crear la cuenta habilitada por defecto.
            'status' => User::STATUS_ACTIVE,

            // Inicializar el contador de intentos fallidos.
            'failed_attempts' => 0,

            // La cuenta no se encuentra bloqueada.
            'locked_at' => null,

            // El usuario todavía no ha iniciado sesión.
            'last_login_at' => null,

        ];
    }

    /**
     * Generar un usuario con la cuenta bloqueada.
     */
    public function locked(): static
    {
        return $this->state(fn(array $attributes) => [

            // Establecer el estado de bloqueo.
            'status' => User::STATUS_LOCKED,

            // Simular el límite predeterminado de intentos.
            'failed_attempts' => 3,

            // Registrar la fecha y hora del bloqueo.
            'locked_at' => now(),

        ]);
    }

    /**
     * Generar un usuario con la cuenta inactiva.
     */
    public function inactive(): static
    {
        return $this->state(fn(array $attributes) => [

            // Deshabilitar administrativamente la cuenta.
            'status' => User::STATUS_INACTIVE,

            // Mantener el contador de intentos en cero.
            'failed_attempts' => 0,

            // No corresponde a un bloqueo por autenticación.
            'locked_at' => null,

        ]);
    }

    /**
     * Generar un usuario con una cantidad determinada
     * de intentos fallidos de autenticación.
     */
    public function withFailedAttempts(int $attempts): static
    {
        return $this->state(fn(array $attributes) => [

            'failed_attempts' => $attempts,

        ]);
    }

    /**
     * Generar un usuario cuyo correo electrónico
     * todavía no ha sido verificado.
     */
    public function unverified(): static
    {
        return $this->state(fn(array $attributes) => [

            'email_verified_at' => null,

        ]);
    }
}
