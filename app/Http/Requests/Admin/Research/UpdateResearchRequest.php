<?php

namespace App\Http\Requests\Admin\Research;

use App\Models\City;
use App\Models\Publication;
use Illuminate\Foundation\Http\FormRequest;

class UpdateResearchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check() && (auth()->user()->role === 'admin' || auth()->user()->role === 'researcher');
    }

    protected function prepareForValidation()
    {
        $mergeData = [];
        if ($this->has('public_id')) {
            $mergeData['decoded_id'] = Publication::wherePublicId($this->public_id)->value('id');
        }
        if ($this->has('city_id') && ! empty($this->city_id)) {
            $mergeData['decoded_city_id'] = City::wherePublicId($this->city_id)->value('id');
        } else {
            $mergeData['decoded_city_id'] = null;
        }
        if (! empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    public function rules(): array
    {
        return [
            'public_id' => 'required|string',
            'decoded_id' => 'required|integer|exists:publications,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'nullable|string|max:255',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:10240',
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
            'decoded_id.exists' => 'A publicação informada é inválida.',
            'decoded_city_id.exists' => 'O município selecionado é inválido.',
        ];
    }
}
