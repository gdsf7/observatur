<?php

namespace App\Http\Requests\Admin\Operator;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\HashidsService;

class UpdateOperatorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role === 'admin';
    }

    protected function prepareForValidation()
    {
        $mergeData = [];
        if ($this->has('hashid')) {
            $mergeData['decoded_id'] = HashidsService::decode($this->hashid);
        }
        if ($this->has('city_id')) {
            $mergeData['decoded_city_id'] = HashidsService::decode($this->city_id);
        }
        if (!empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    public function rules(): array
    {
        return [
            'hashid' => 'required|string',
            'decoded_id' => 'required|integer|exists:operators,id',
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
            'decoded_id.exists' => 'O provedor de turismo informado é inválido.',
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
