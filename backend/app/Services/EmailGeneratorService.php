<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class EmailGeneratorService
{
    private const DOMAIN = 'mail.com';

    /**
     * Generar la base del correo electrónico.
     */
    public function generateBase(
        string $firstName,
        string $firstLastName,
        ?string $secondLastName = null
    ): string {

        // Normalizar los nombres y apellidos.
        $firstName = $this->normalize($firstName);

        $firstLastName = $this->normalize($firstLastName);

        $secondLastName = $this->normalize(
            $secondLastName ?? ''
        );

        // Evitar generar correos sin nombre o apellido.
        if ($firstName === '' || $firstLastName === '') {

            throw ValidationException::withMessages([
                'first_name' => [
                    'No se pudo generar el correo con los datos ingresados.',
                ],
            ]);
        }

        // Primera letra del nombre.
        $initial = substr($firstName, 0, 1);

        // Primera letra del segundo apellido.
        $lastInitial = substr($secondLastName, 0, 1);

        // Reservar espacio para posibles sufijos numéricos.
        return substr(
            $initial . $firstLastName . $lastInitial,
            0,
            54
        );
    }

    /**
     * Generar un correo disponible.
     *
     * IMPORTANTE:
     * Este método identifica un candidato disponible.
     * La garantía final de unicidad corresponde a la
     * restricción UNIQUE y al reintento de persistencia.
     */
    public function generate(
        string $firstName,
        string $firstLastName,
        ?string $secondLastName = null
    ): string {

        $base = $this->generateBase(
            $firstName,
            $firstLastName,
            $secondLastName
        );

        $suffix = 0;

        do {

            // Si el sufijo es cero no se agrega al correo.
            $email = $base
                . ($suffix === 0 ? '' : $suffix)
                . '@'
                . self::DOMAIN;

            // Incluir cuentas eliminadas lógicamente.
            $exists = User::withTrashed()
                ->where('email', $email)
                ->exists();

            $suffix++;

        } while ($exists);

        return $email;
    }

    /**
     * Eliminar tildes, espacios y caracteres especiales.
     */
    private function normalize(string $value): string
    {
        $value = Str::ascii($value);

        $value = strtolower($value);

        return preg_replace('/[^a-z]/', '', $value);
    }
}
