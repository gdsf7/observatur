<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $this->sharedUser($request->user()),
            ],
            'flash' => [
                'message' => $request->session()->get('message'),
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }

    /**
     * The signed-in user as every page receives it: only the name, the role, the photo and the
     * `public_id`. The e-mail, the Google fields and the profile columns stay on the server; a
     * page that needs more (the profile page) gets it in its own props.
     *
     * @return array{public_id: string, first_name: string, last_name: ?string, role: string, profile_photo_url: ?string}|null
     */
    private function sharedUser(?User $user): ?array
    {
        if (! $user) {
            return null;
        }

        return [
            'public_id' => $user->public_id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'role' => $user->role,
            'profile_photo_url' => $user->profile_photo_url,
        ];
    }
}
