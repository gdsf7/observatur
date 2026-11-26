<?php

namespace App\Http\Requests\Admin\Operator;

use App\Models\City;
use Illuminate\Foundation\Http\FormRequest;

class CreateOperatorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role === 'admin';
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
            'city_id' => 'required|string',
            'decoded_city_id' => 'required|integer|exists:cities,id',
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'cnpj' => 'nullable|string|max:20',
            'lat' => 'nullable|string|max:50',
            'lng' => 'nullable|string|max:50',
            'show' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
