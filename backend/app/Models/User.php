<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;
    use SoftDeletes;

    // Estados permitidos para las cuentas.
    public const STATUS_ACTIVE = 'ACTIVE';
    public const STATUS_LOCKED = 'LOCKED';
    public const STATUS_INACTIVE = 'INACTIVE';

    // Campos permitidos para asignación masiva.
    protected $fillable = [
        'person_id',
        'name',
        'username',
        'email',
        'password',
    ];

    // Campos que no deben aparecer en respuestas JSON.
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'failed_attempts' => 'integer',
            'locked_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    /**
     * Persona asociada al usuario.
     */
    public function person(): BelongsTo
    {
        return $this->belongsTo(Person::class);
    }

    /**
     * Roles asignados al usuario.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(
            Role::class,
            'role_user'
        )->withTimestamps();
    }

    /**
     * Historial de sesiones del usuario.
     */
    public function sessions(): HasMany
    {
        return $this->hasMany(UserSession::class);
    }

    /**
     * Historial de acciones del usuario.
     */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }

    /**
     * Verificar si posee un rol habilitado.
     */
    public function hasRole(string $role): bool
    {
        return $this->roles()
            ->where('roles.name', $role)
            ->where('roles.is_active', true)
            ->exists();
    }

    /**
     * Verificar si es administrador.
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('ADMIN');
    }

    /**
     * Verificar si la cuenta está habilitada.
     */
    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    /**
     * Verificar si la cuenta está bloqueada.
     */
    public function isLocked(): bool
    {
        return $this->status === self::STATUS_LOCKED;
    }
}
