<?php

namespace App\Http\Requests\Admin\Spot;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\HashidsService;

class CreateSpotRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role === 'admin';
    }

    protected function prepareForValidation()
    {
        if ($this->has('city_id')) {
            $decodedId = HashidsService::decode($this->city_id);
            $this->merge([
                'decoded_city_id' => $decodedId,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'city_id' => 'required|string',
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
