<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class ValidIdentification implements ValidationRule
{
    /**
     * Validar las reglas de negocio de la identificación.
     */
    public function validate(
        string $attribute,
        mixed $value,
        Closure $fail
    ): void {

        // Verificar que sea una cadena de exactamente 10 dígitos.
        if (
            !is_string($value) ||
            !preg_match('/^[0-9]{10}$/D', $value)
        ) {
            $fail('La identificación debe contener exactamente 10 dígitos.');

            return;
        }

        // Verificar que no existan cuatro dígitos
        // iguales consecutivos.
        if (preg_match('/([0-9])\1{3}/', $value)) {

            $fail(
                'La identificación no puede contener cuatro '
                . 'dígitos iguales consecutivos.'
            );
        }
    }
}
