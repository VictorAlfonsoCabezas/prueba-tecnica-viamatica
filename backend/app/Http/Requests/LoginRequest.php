<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    /**
     * Determinar si la petición está autorizada.
     */
    public function authorize(): bool
    {
        // Cualquier persona puede intentar iniciar sesión.
        // No necesita estar autenticada previamente.
        return true;
    }

    /**
     * Normalizar los datos antes de validarlos.
     */
    protected function prepareForValidation(): void
    {
        // Eliminar espacios accidentales al inicio
        // y al final del identificador.
        if (is_string($this->input('login'))) {

            $this->merge([
                'login' => trim($this->input('login')),
            ]);
        }
    }

    /**
     * Reglas de validación del inicio de sesión.
     */
    public function rules(): array
    {
        return [

            // Puede contener el correo electrónico
            // o el nombre de usuario.
            'login' => [
                'required',
                'string',
                'max:255',
            ],

            // Contraseña ingresada por el usuario.
            'password' => [
                'required',
                'string',
                'max:72',
            ],
        ];
    }

    /**
     * Personalizar los mensajes de validación.
     */
    public function messages(): array
    {
        return [

            'login.required' =>
            'Ingrese su correo electrónico o usuario.',

            'login.string' =>
            'El usuario o correo debe ser una cadena de texto.',

            'login.max' =>
            'El usuario o correo supera la longitud permitida.',

            'password.required' =>
            'Ingrese su contraseña.',

            'password.string' =>
            'La contraseña debe ser una cadena de texto.',

            'password.max' =>
            'La contraseña supera la longitud permitida.',
        ];
    }
}
