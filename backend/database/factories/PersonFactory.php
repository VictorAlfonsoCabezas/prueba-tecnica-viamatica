<?php

namespace Database\Factories;

use App\Models\Person;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Person>
 */
class PersonFactory extends Factory
{
    /**
     * Modelo asociado a la factory.
     */
    protected $model = Person::class;

    /**
     * Definir los datos predeterminados de una persona.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [

            // Generar los nombres de la persona.
            'first_name' => fake()->firstName(),

            'second_name' => fake()->firstName(),

            // Generar los apellidos de la persona.
            'first_last_name' => fake()->lastName(),

            'second_last_name' => fake()->lastName(),

            // Generar una identificación numérica única
            // de exactamente 10 caracteres para pruebas.
            'identification' => fake()
                ->unique()
                ->numerify('##########'),

            // Generar una fecha de nacimiento correspondiente
            // a una persona adulta de entre 18 y 65 años.
            'birth_date' => fake()
                ->dateTimeBetween('-65 years', '-18 years')
                ->format('Y-m-d'),

        ];
    }

    /**
     * Generar una persona sin segundo nombre
     * ni segundo apellido.
     */
    public function withoutSecondaryNames(): static
    {
        return $this->state(fn(array $attributes) => [

            'second_name' => null,

            'second_last_name' => null,

        ]);
    }
}
