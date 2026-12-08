<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Rules\ValidIdentification;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    /**
     * Verificar autorización sobre el usuario solicitado.
     */
    public function authorize(): bool
    {
        $target = $this->route('user');

        return $target instanceof User
            && ($this->user()?->can('update', $target) ?? false);
    }

    public function rules(): array
    {
        // Usuario que se desea modificar.
        $target = $this->route('user');

        // Verificar si un administrador está gestionando
        // una cuenta diferente a la suya.
        $isManagingUser = $this->user()->isAdmin()
            && $this->user()->id !== $target->id;

        return [

            'first_name' => [
                'sometimes',
                'required',
                'string',
                'max:60',
            ],

            'second_name' => [
                'sometimes',
                'nullable',
                'string',
                'max:60',
            ],

            'first_last_name' => [
                'sometimes',
                'required',
                'string',
                'max:60',
            ],

            'second_last_name' => [
                'sometimes',
                'nullable',
                'string',
                'max:60',
            ],

            'birth_date' => [
                'sometimes',
                'nullable',
                'date_format:Y-m-d',
                'before_or_equal:today',
            ],

            // Solo un administrador puede cambiar
            // la identificación de un usuario común.
            'identification' => $isManagingUser
                ? [
                    'sometimes',
                    'required',
                    'string',
                    new ValidIdentification(),
                    Rule::unique('persons', 'identification')
                        ->ignore($target->person_id),
                ]
                : ['prohibited'],

            // Solo un administrador puede modificar
            // el nombre de usuario de una cuenta común.
            'username' => $isManagingUser
                ? [
                    'sometimes',
                    'required',
                    'string',
                    'min:8',
                    'max:20',
                    'regex:/^[a-zA-Z0-9]+$/D',
                    'regex:/[A-Z]/',
                    'regex:/[0-9]/',
                    Rule::unique('users', 'username')
                        ->ignore($target->id),
                ]
                : ['prohibited'],

            // Campos gestionados mediante otros procesos.
            'email' => ['prohibited'],
            'password' => ['prohibited'],
            'role' => ['prohibited'],
            'roles' => ['prohibited'],
            'role_id' => ['prohibited'],
            'status' => ['prohibited'],
            'person_id' => ['prohibited'],
            'failed_attempts' => ['prohibited'],
            'locked_at' => ['prohibited'],
        ];
    }
}
