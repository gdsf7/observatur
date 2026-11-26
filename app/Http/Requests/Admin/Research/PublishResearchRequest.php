<?php

namespace App\Http\Requests\Admin\Research;

use App\Models\City;
use Illuminate\Foundation\Http\FormRequest;

class PublishResearchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check() && (auth()->user()->role === 'admin' || auth()->user()->role === 'researcher');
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
            'city_id' => 'nullable|string',
            'decoded_city_id' => 'nullable|integer|exists:cities,id',
            'is_featured' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
