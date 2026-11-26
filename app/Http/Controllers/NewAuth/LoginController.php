<?php

namespace App\Http\Controllers\NewAuth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    /**
     * Log the user in, throttled per email and IP, and renew the session.
     */
    public function LoginSubmit(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return redirect()->route('LandingPage');
    }

    /**
     * Log the user out and invalidate the session.
     */
    public function LogoutSubmit(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('LandingPage');
    }
}
