<?php

namespace App\Http\Requests\Newsletter;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates the public newsletter sign-up form on the home page.
 */
class SubscribeNewsletterRequest extends FormRequest
{
    /**
     * The sign-up is public: anyone visiting the home page may subscribe.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalizes the e-mail so the same address typed with other casing or
     * surrounding spaces maps to the same subscriber.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge([
                'email' => mb_strtolower(trim($this->input('email'))),
            ]);
        }
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required' => 'Informe seu e-mail.',
            'email.string' => 'Informe um e-mail válido.',
            'email.email' => 'Informe um e-mail válido.',
            'email.max' => 'O e-mail pode ter no máximo 255 caracteres.',
        ];
    }
}
