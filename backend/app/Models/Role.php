<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Un rol puede pertenecer a varios usuarios.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'role_user'
        )->withTimestamps();
    }

    /**
     * Un rol puede tener varias opciones de menú.
     */
    public function menuOptions(): BelongsToMany
    {
        return $this->belongsToMany(
            MenuOption::class,
            'role_menu_option'
        )->withTimestamps();
    }
}
