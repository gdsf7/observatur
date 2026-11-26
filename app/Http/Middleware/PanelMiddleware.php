<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * The admin panel shared by the admin (the super) and a city manager with a city. What only the super
 * does stays behind `AdminMiddleware` (alias `admin`).
 */
class PanelMiddleware
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! auth()->check()) {
            return redirect()->route('login');
        }

        $user = auth()->user();

        if (! $user->isAdmin() && ! $user->isManager()) {
            abort(403, 'Acesso não autorizado.');
        }

        return $next($request);
    }
}
