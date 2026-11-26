<?php

namespace App\Http\Requests\Admin\Concerns;

use Closure;

/**
 * The city field of a panel form: a city manager can only save a record in their own city. The rule
 * sits on `city_id` (the field the screen shows the error under) and reads the `decoded_city_id`
 * that `prepareForValidation()` merged. The admin passes any city.
 */
trait ValidatesManagedCity
{
    protected function managedCityRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            $cityId = $this->input('decoded_city_id');

            if (! $this->user()->canManageCity($cityId === null ? null : (int) $cityId)) {
                $fail('Você só pode cadastrar no seu município.');
            }
        };
    }

    protected function actsInThePanel(): bool
    {
        $user = $this->user();

        return $user !== null && ($user->isAdmin() || $user->isManager());
    }
}
