<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        $this->configureRateLimiters();
    }

    /**
     * Named rate limiters used by public routes.
     *
     * `newsletter` (home page sign-up) is keyed by IP and counts every attempt,
     * including the ones the validation refuses. 20 per minute lets a group on a
     * shared network (an event, a demo) sign up together. Without `response`, going
     * over the limit becomes a 429 page that Inertia shows as an error modal; coming
     * back with a validation error keeps the visitor on the form.
     */
    protected function configureRateLimiters(): void
    {
        RateLimiter::for('newsletter', fn (Request $request) => Limit::perMinute(20)
            ->by('ip:'.$request->ip())
            ->response(fn () => back()->withErrors([
                'email' => 'Muitas tentativas. Aguarde um minuto e tente novamente.',
            ])));
    }
}
