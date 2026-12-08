<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Rules\ValidIdentification;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    /**
     * Verificar que el usuario autenticado
     * tenga permisos para crear cuentas.
     */
    public function authorize(): bool
    {
        // Comprueba si el usuario autenticado
        // tiene permiso para crear usuarios.
        return $this->user()?->can('create', User::class)
            ?? false;
    }

    /**
     * Reglas de validación.
     */
    public function rules(): array
    {
        return [

            // Datos personales.
            'first_name' => [
                'required',
                'string',
                'max:60',
            ],

            'second_name' => [
                'nullable',
                'string',
                'max:60',
            ],

            'first_last_name' => [
                'required',
                'string',
                'max:60',
            ],

            'second_last_name' => [
                'nullable',
                'string',
                'max:60',
            ],

            // Validar identificación.
            'identification' => [
                'bail',
                'required',
                'string',
                new ValidIdentification(),
                Rule::unique('persons', 'identification'),
            ],

            'birth_date' => [
                'nullable',
                'date_format:Y-m-d',
                'before_or_equal:today',
            ],

            // Validar nombre de usuario.
            'username' => [
                'bail',
                'required',
                'string',
                'min:8',
                'max:20',
                'regex:/^[a-zA-Z0-9]+$/D',
                'regex:/[A-Z]/',
                'regex:/[0-9]/',
                Rule::unique('users', 'username'),
            ],

            // Validar contraseña.
            'password' => [
                'required',
                'string',
                'min:8',
                'max:72',
                'regex:/[A-Z]/',
                'regex:/[\p{P}\p{S}]/u',
                'not_regex:/\s/u',
                'confirmed',
                function ($attribute, $value, $fail) {
                    if (is_string($value) && strlen($value) > 72) {
                        $fail('La contraseña no puede superar 72 bytes.');
                    }
                },
            ],

            // Campos que no pueden enviarse manualmente.
            'email' => ['prohibited'],
            'role' => ['prohibited'],
            'roles' => ['prohibited'],
            'role_id' => ['prohibited'],
            'status' => ['prohibited'],
            'failed_attempts' => ['prohibited'],
            'person_id' => ['prohibited'],
            'locked_at' => ['prohibited'],
        ];
    }

    /**
     * Mensajes personalizados.
     */
    public function messages(): array
    {
        return [
            'first_name.required' =>
            'El primer nombre es obligatorio.',

            'first_last_name.required' =>
            'El primer apellido es obligatorio.',

            'identification.required' =>
            'La identificación es obligatoria.',

            'identification.unique' =>
            'La identificación ya se encuentra registrada.',

            'username.required' =>
            'El nombre de usuario es obligatorio.',

            'username.unique' =>
            'El nombre de usuario ya existe.',

            'username.min' =>
            'El usuario debe tener al menos 8 caracteres.',

            'username.max' =>
            'El usuario no puede superar 20 caracteres.',

            'username.regex' =>
            'El usuario debe ser alfanumérico y contener '
                . 'al menos una mayúscula y un número.',

            'password.required' =>
            'La contraseña es obligatoria.',

            'password.min' =>
            'La contraseña debe tener al menos 8 caracteres.',

            'password.regex' =>
            'La contraseña debe contener una mayúscula '
                . 'y un signo especial.',

            'password.not_regex' =>
            'La contraseña no puede contener espacios.',

            'password.confirmed' =>
            'Las contraseñas no coinciden.',

            'email.prohibited' =>
            'El correo electrónico se genera automáticamente.',
        ];
    }
}
