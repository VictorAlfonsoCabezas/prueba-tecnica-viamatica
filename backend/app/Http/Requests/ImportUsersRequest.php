<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class ImportUsersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', User::class)
            ?? false;
    }

    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'mimes:csv,txt',
                'extensions:csv',
                'max:2048',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Debe seleccionar un archivo.',
            'file.file' => 'El archivo no es válido.',
            'file.mimes' => 'Debe seleccionar un archivo CSV.',
            'file.extensions' => 'La extensión debe ser CSV.',
            'file.max' => 'El archivo no puede superar los 2 MB.',
        ];
    }
}