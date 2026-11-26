<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Models\Concerns\HasPublicId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, HasPublicId, Notifiable;

    protected $appends = ['profile_photo_url'];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'password',
        'profile_photo',
        'role',
        'google_id',
        'google_token',
        'city_id',
        'lattes_link',
        'institution',
        'bio',
        'show_on_homepage',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'id',
        'city_id',
        'password',
        'remember_token',
        'google_id',
        'google_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'show_on_homepage' => 'boolean',
        ];
    }

    public function getProfilePhotoUrlAttribute(): ?string
    {
        if (! $this->profile_photo) {
            return null;
        }

        if (str_starts_with($this->profile_photo, 'http://') || str_starts_with($this->profile_photo, 'https://')) {
            return $this->profile_photo;
        }

        if (str_starts_with($this->profile_photo, 'assets/') || str_starts_with($this->profile_photo, '/')) {
            return asset($this->profile_photo);
        }

        return Storage::disk('public')->url($this->profile_photo);
    }

    /**
     * O super admin: o painel inteiro, as sincronizações e o cadastro de gestores.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * O gestor de um município: o painel recortado pela cidade dele. Sem cidade (a cidade foi
     * apagada), não é gestor de nada.
     */
    public function isManager(): bool
    {
        return $this->role === 'manager' && $this->city_id !== null;
    }

    /**
     * Se o usuário pode gravar um registro na cidade dada: o admin em qualquer uma (inclusive
     * nenhuma), o gestor só na dele, os outros papéis em nenhuma.
     */
    public function canManageCity(?int $cityId): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        return $this->isManager() && $cityId !== null && $cityId === (int) $this->city_id;
    }

    public function subscriber(): HasOne
    {
        return $this->hasOne(Subscriber::class);
    }

    public function city()
    {
        return $this->belongsTo(City::class);
    }
}
