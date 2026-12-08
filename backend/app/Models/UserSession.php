<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Laravel\Sanctum\PersonalAccessToken;

class UserSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'personal_access_token_id',
        'active_user_id',
        'ip_address',
        'user_agent',
        'login_at',
        'logout_at',
        'expires_at',
        'revoked_at',
        'end_reason',
    ];

    protected $casts = [
        'login_at' => 'datetime',
        'logout_at' => 'datetime',
        'expires_at' => 'datetime',
        'revoked_at' => 'datetime',
    ];

    /**
     * Usuario propietario de la sesión.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Token de autenticación asociado.
     */
    public function token(): BelongsTo
    {
        return $this->belongsTo(
            PersonalAccessToken::class,
            'personal_access_token_id'
        );
    }

    /**
     * Determinar si la sesión continúa vigente.
     */
    public function isActive(): bool
    {
        return

            // La sesión debe estar reservada como activa.
            $this->active_user_id !== null

            // La sesión no debe haber finalizado.
            && $this->logout_at === null

            // La sesión no debe estar revocada.
            && $this->revoked_at === null

            // Debe existir un identificador de token asociado.
            && $this->personal_access_token_id !== null

            // La fecha de expiración debe estar definida.
            && $this->expires_at !== null

            // La fecha de expiración debe ser futura.
            && $this->expires_at->isFuture();
    }
}
