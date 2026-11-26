<?php

namespace App\Http\Requests\Admin\Research;

use App\Http\Requests\Admin\Concerns\ValidatesManagedCity;
use App\Models\City;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublishResearchRequest extends FormRequest
{
    use ValidatesManagedCity;

    public function authorize(): bool
    {
        return $this->actsInThePanel() || $this->user()?->role === 'researcher';
    }

    protected function prepareForValidation()
    {
        if ($this->has('city_id') && ! empty($this->city_id)) {
            $decodedId = City::wherePublicId($this->city_id)->value('id');
            $this->merge([
                'decoded_city_id' => $decodedId,
            ]);
        } else {
            $this->merge([
                'decoded_city_id' => null,
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'nullable|string|max:255',
            'file' => 'required|file|mimes:pdf,doc,docx|max:10240',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'authors' => 'nullable|string|max:255',
            'metadata' => 'nullable|string',
            'city_id' => [Rule::requiredIf(fn () => $this->user()->isManager()), 'nullable', 'string', $this->managedCityRule()],
            'decoded_city_id' => 'nullable|integer|exists:cities,id',
            'is_featured' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'city_id.required' => 'Selecione o município.',
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
