<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Person extends Model
{
    // Habilita factories y eliminación lógica.
    use HasFactory, SoftDeletes;

    // Nombre de la tabla en la base de datos.
    protected $table = 'persons';

    // Campos permitidos para asignación masiva.
    protected $fillable = [
        'first_name',
        'second_name',
        'first_last_name',
        'second_last_name',
        'identification',
        'birth_date',
    ];

    // Conversión automática de tipos de datos.
    protected $casts = [
        'birth_date' => 'date',
    ];

    /**
     * Una persona solamente puede tener un usuario.
     */
    public function user(): HasOne
    {
        return $this->hasOne(User::class, 'person_id');
    }

    /**
     * Obtener el nombre completo de la persona.
     */
    public function getFullNameAttribute(): string
    {
        return implode(' ', array_filter([
            $this->first_name,
            $this->second_name,
            $this->first_last_name,
            $this->second_last_name,
        ]));
    }
}
