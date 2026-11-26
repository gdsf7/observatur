<?php

namespace App\Http\Controllers\Welcome;

use App\Http\Controllers\Controller;
use App\Http\Requests\Newsletter\SubscribeNewsletterRequest;
use App\Models\Subscriber;
use Illuminate\Http\RedirectResponse;

class NewsletterController extends Controller
{
    /**
     * Records a newsletter subscriber from the home page form. No e-mail is sent yet.
     *
     * A repeated address keeps its single row (the unique index on `subscribers.email`
     * backs `firstOrCreate`), and the answer is the same for a new and a repeated
     * address, so the response never tells whether someone is already on the list.
     * The address is never logged nor echoed back.
     */
    public function subscribe(SubscribeNewsletterRequest $request): RedirectResponse
    {
        Subscriber::firstOrCreate(['email' => $request->validated('email')]);

        return back()->with('success', 'Inscrição registrada. Obrigado pelo interesse!');
    }
}
