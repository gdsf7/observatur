<?php

namespace App\Http\Requests\Admin\Event;

use App\Http\Requests\Admin\Concerns\ValidatesManagedCity;
use App\Models\City;
use App\Models\Event;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEventRequest extends FormRequest
{
    use ValidatesManagedCity;

    public function authorize(): bool
    {
        return $this->actsInThePanel();
    }

    protected function prepareForValidation(): void
    {
        $mergeData = [];
        if ($this->has('public_id')) {
            $mergeData['decoded_id'] = Event::wherePublicId($this->public_id)->value('id');
        }
        if ($this->has('city_id')) {
            $mergeData['decoded_city_id'] = City::wherePublicId($this->city_id)->value('id');
        }
        if (! empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'public_id' => 'required|string',
            'decoded_id' => 'required|integer|exists:events,id',
            'city_id' => ['required', 'string', $this->managedCityRule()],
            'decoded_city_id' => 'required|integer|exists:cities,id',
            'name' => 'required|string|max:255',
            'start_date' => 'required|date_format:Y-m-d',
            'end_date' => 'required|date_format:Y-m-d|after_or_equal:start_date',
            'local' => 'required|string|max:255',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'decoded_id.exists' => 'O evento informado é inválido.',
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
            'start_date.date_format' => 'Informe a data no formato do calendário.',
            'end_date.date_format' => 'Informe a data no formato do calendário.',
            'end_date.after_or_equal' => 'A data de fim não pode ser antes da data de início.',
        ];
    }
}
