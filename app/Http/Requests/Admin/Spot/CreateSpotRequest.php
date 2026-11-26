<?php

namespace App\Http\Requests\Admin\Spot;

use App\Http\Requests\Admin\Concerns\ValidatesManagedCity;
use App\Models\City;
use Illuminate\Foundation\Http\FormRequest;

class CreateSpotRequest extends FormRequest
{
    use ValidatesManagedCity;

    public function authorize(): bool
    {
        return $this->actsInThePanel();
    }

    protected function prepareForValidation()
    {
        if ($this->has('city_id')) {
            $decodedId = City::wherePublicId($this->city_id)->value('id');
            $this->merge([
                'decoded_city_id' => $decodedId,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'city_id' => ['required', 'string', $this->managedCityRule()],
            'decoded_city_id' => 'required|integer|exists:cities,id',
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'lat' => 'required|string|max:50',
            'lng' => 'required|string|max:50',
            'show' => 'boolean',
            'external_link' => 'nullable|url|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
