<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transformar el usuario en una respuesta JSON.
     */
    public function toArray(Request $request): array
    {
        return [

            // Información general de la cuenta.
            'id' => $this->id,

            'name' => $this->name,

            'username' => $this->username,

            'email' => $this->email,

            'status' => $this->status,

            'failed_attempts' => $this->failed_attempts,

            'locked_at' => $this->locked_at?->toIso8601String(),

            'last_login_at' =>
                $this->last_login_at?->toIso8601String(),

            // Datos personales.
            // Solo se incluyen si la relación fue cargada.
            'person' => $this->whenLoaded(
                'person',
                function () {

                    return [
                        'id' => $this->person->id,

                        'first_name' =>
                            $this->person->first_name,

                        'second_name' =>
                            $this->person->second_name,

                        'first_last_name' =>
                            $this->person->first_last_name,

                        'second_last_name' =>
                            $this->person->second_last_name,

                        'identification' =>
                            $this->person->identification,

                        'birth_date' =>
                            $this->person->birth_date?->format('Y-m-d'),
                    ];
                }
            ),

            // Roles asociados al usuario.
            'roles' => $this->whenLoaded(
                'roles',
                function () {

                    return $this->roles->map(
                        function ($role) {

                            return [
                                'id' => $role->id,
                                'name' => $role->name,
                                'description' => $role->description,
                            ];
                        }
                    );
                }
            ),

            // Fechas de control.
            'created_at' =>
                $this->created_at?->toIso8601String(),

            'updated_at' =>
                $this->updated_at?->toIso8601String(),
        ];
    }
}
