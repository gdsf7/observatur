<?php

namespace App\Services;

use Vinkla\Hashids\Facades\Hashids;

class HashidsService
{
    public static function encode(int $id): string
    {
        return Hashids::encode($id);
    }

    public static function decode(string $hashid): ?int
    {
        $decoded = Hashids::decode($hashid);
        return !empty($decoded) ? $decoded[0] : null;
    }
}
