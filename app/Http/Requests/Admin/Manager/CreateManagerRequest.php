<?php

namespace App\Http\Requests\Admin\Manager;

use App\Models\City;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class CreateManagerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'decoded_city_id' => filled($this->city_id) ? City::wherePublicId($this->city_id)->value('id') : null,
        ]);
    }

    /**
     * The city error sits on `city_id`, the field the screen shows it under.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8',
            'city_id' => [
                'required',
                'string',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if ($this->input('decoded_city_id') === null) {
                        $fail('O município selecionado é inválido.');
                    }
                },
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Este endereço de e-mail já está sendo utilizado.',
            'password.min' => 'A senha deve conter no mínimo 8 caracteres.',
            'city_id.required' => 'Selecione o município do gestor.',
        ];
    }
}
