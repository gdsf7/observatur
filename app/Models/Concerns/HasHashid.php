<?php

namespace App\Models\Concerns;

use App\Services\HashidsService;

trait HasHashid
{
    /**
     * Accessor for hashid attribute.
     */
    public function getHashidAttribute(): string
    {
        return HashidsService::encode($this->id);
    }
}
