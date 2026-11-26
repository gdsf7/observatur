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
     * The super admin: the whole panel, the syncs and registering city managers.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * A city manager: the panel cut to their city. Without a city (the city was deleted) they
     * manage nothing.
     */
    public function isManager(): bool
    {
        return $this->role === 'manager' && $this->city_id !== null;
    }

    /**
     * Whether the user may save a record in the given city: the admin in any (or none), a
     * manager only in theirs, any other role in none.
     */
    public function canManageCity(?int $cityId): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        return $this->isManager() && $cityId !== null && $cityId === (int) $this->city_id;
    }

    /**
     * Whether the user enters the shared admin panel: the admin and a manager with a city.
     */
    public function canUsePanel(): bool
    {
        return $this->isAdmin() || $this->isManager();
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
