<?php

namespace App\Http\Requests\Admin\Operator;

use App\Http\Requests\Admin\Concerns\ValidatesManagedCity;
use App\Models\City;
use App\Models\Operator;
use Illuminate\Foundation\Http\FormRequest;

class UpdateOperatorRequest extends FormRequest
{
    use ValidatesManagedCity;

    public function authorize(): bool
    {
        return $this->actsInThePanel();
    }

    protected function prepareForValidation()
    {
        $mergeData = [];
        if ($this->has('public_id')) {
            $mergeData['decoded_id'] = Operator::wherePublicId($this->public_id)->value('id');
        }
        if ($this->has('city_id')) {
            $mergeData['decoded_city_id'] = City::wherePublicId($this->city_id)->value('id');
        }
        if (! empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    public function rules(): array
    {
        return [
            'public_id' => 'required|string',
            'decoded_id' => 'required|integer|exists:operators,id',
            'city_id' => ['required', 'string', $this->managedCityRule()],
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
