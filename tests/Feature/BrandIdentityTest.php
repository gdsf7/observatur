<?php

use App\Models\City;
use App\Models\User;

/**
 * The brand identity taken from the logo: the palette tokens, their contrast,
 * the heading font, and the screens that use them (landing and top menu).
 */
function brandTokens(): array
{
    return json_decode(file_get_contents(resource_path('css/brand-tokens.json')), true, flags: JSON_THROW_ON_ERROR);
}

/**
 * Resolves "primary", "accent-600" or "surface-dark-muted" to its hex.
 */
function brandColor(string $name): string
{
    $tokens = brandTokens();

    if ($name === 'white') {
        return '#FFFFFF';
    }

    foreach ($tokens as $group => $shades) {
        if ($name === $group) {
            return $shades['DEFAULT'];
        }

        if (str_starts_with($name, $group.'-')) {
            $shade = substr($name, strlen($group) + 1);

            if (isset($shades[$shade])) {
                return $shades[$shade];
            }
        }
    }

    throw new InvalidArgumentException("Unknown brand color {$name}");
}

function relativeLuminance(string $hex): float
{
    $channels = array_map(function (string $pair): float {
        $value = hexdec($pair) / 255;

        return $value <= 0.03928 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
    }, str_split(ltrim($hex, '#'), 2));

    return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
}

function contrastRatio(string $a, string $b): float
{
    $la = relativeLuminance($a);
    $lb = relativeLuminance($b);

    return (max($la, $lb) + 0.05) / (min($la, $lb) + 0.05);
}

it('takes the three brand colors from the logo and names every role', function () {
    $tokens = brandTokens();

    expect($tokens['primary']['DEFAULT'])->toBe('#1D5260')
        ->and($tokens['accent']['DEFAULT'])->toBe('#E26739')
        ->and($tokens['secondary']['DEFAULT'])->toBe('#9A3133')
        ->and(array_keys($tokens['surface']))->toEqualCanonicalizing(['DEFAULT', 'muted', 'dark', 'dark-muted', 'dark-raised'])
        ->and(array_keys($tokens['ink']))->toEqualCanonicalizing(['DEFAULT', 'muted', 'dark', 'dark-muted']);

    foreach (['primary', 'accent', 'secondary'] as $group) {
        expect(array_keys($tokens[$group]))->toEqualCanonicalizing(
            ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950', 'DEFAULT']
        );
    }
});

it('keeps every text pair of the palette at 4.5:1 or more', function (string $text, string $background) {
    expect(contrastRatio(brandColor($text), brandColor($background)))->toBeGreaterThanOrEqual(4.5);
})->with([
    ['white', 'primary'],
    ['white', 'accent-600'],
    ['white', 'secondary'],
    ['ink', 'surface'],
    ['ink', 'surface-muted'],
    ['ink-muted', 'surface'],
    ['ink-muted', 'surface-muted'],
    ['ink-dark', 'surface-dark'],
    ['ink-dark', 'surface-dark-muted'],
    ['ink-dark-muted', 'surface-dark'],
    ['ink-dark-muted', 'surface-dark-muted'],
    ['primary', 'surface'],
    ['primary', 'surface-muted'],
    ['secondary', 'surface'],
    ['secondary', 'surface-muted'],
    ['accent-700', 'surface'],
    ['accent-700', 'surface-muted'],
    ['primary-300', 'surface-dark'],
    ['primary-300', 'surface-dark-muted'],
    ['accent-300', 'surface-dark'],
    ['accent-300', 'surface-dark-muted'],
    ['secondary-300', 'surface-dark'],
    ['secondary-300', 'surface-dark-muted'],
    ['primary-100', 'primary-950'],
    ['primary-200', 'primary-950'],
    ['accent-300', 'primary-950'],
    ['primary-800', 'primary-50'],
    ['accent-700', 'accent-50'],
    ['primary-200', 'primary-900'],
    ['white', 'primary-700'],
    ['primary-300', 'surface-dark-raised'],
]);

it('wires the tokens and the Quicksand heading font without a CDN', function () {
    $config = file_get_contents(base_path('tailwind.config.js'));
    $package = json_decode(file_get_contents(base_path('package.json')), true);
    $app = file_get_contents(resource_path('js/app.jsx'));

    expect($config)
        ->toContain('resources/css/brand-tokens.json')
        ->toContain("display: ['Quicksand'")
        ->and($package['dependencies'])->toHaveKey('@fontsource/quicksand');

    foreach (['500', '600', '700'] as $weight) {
        expect($app)->toContain("import '@fontsource/quicksand/{$weight}.css';");
    }

    // No file under resources/ loads Quicksand from a font CDN.
    $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(resource_path(), FilesystemIterator::SKIP_DOTS));

    foreach ($files as $file) {
        $source = strtolower(file_get_contents($file->getPathname()));

        foreach (['fonts.googleapis', 'fonts.bunny.net', 'fonts.gstatic'] as $cdn) {
            $loadsQuicksandFromCdn = preg_match('/'.preg_quote($cdn, '/').'[^\s"\'<>)]*quicksand/', $source) === 1;

            expect($loadsQuicksandFromCdn)->toBeFalse("{$file->getPathname()} loads Quicksand from {$cdn}");
        }
    }
});

/**
 * The string literals of a JSX source ("…", '…' and `…`), where its classes live.
 *
 * @return list<string>
 */
function jsxStringLiterals(string $source): array
{
    preg_match_all('/"[^"\n]*"|\'[^\'\n]*\'|`[^`]*`/', $source, $matches);

    return $matches[0];
}

dataset('brand screens', [
    'top menu' => ['js/Components/Main/TopBar.jsx'],
    'landing' => ['js/Pages/Main/LandingPage.jsx'],
    'section heading' => ['js/Components/Main/SectionHeading.jsx'],
    'back link' => ['js/Components/Main/BackLink.jsx'],
    'page banner' => ['js/Components/Main/PageBanner.jsx'],
    'icon field' => ['js/Components/Main/IconField.jsx'],
    'auth shell' => ['js/Components/Main/AuthShell.jsx'],
    'login' => ['js/Pages/NewAuth/Login.jsx'],
    'register' => ['js/Pages/NewAuth/Register.jsx'],
    'city page' => ['js/Pages/Main/CityPage.jsx'],
    'city operators' => ['js/Pages/Main/CityOperatorsPage.jsx'],
    'researches' => ['js/Pages/Main/ResearchesPage.jsx'],
    'pagination' => ['js/Components/Main/Pagination.jsx'],
    'indicators' => ['js/Pages/Main/IndicatorsPage.jsx'],
]);

it('paints the brand screens only with tokens', function (string $file) {
    $source = file_get_contents(resource_path($file));

    expect($source)
        ->not->toMatch('/\[#[0-9a-fA-F]{3,8}\]/')
        ->not->toMatch('/\b(?:gray-(?:150|350|450|550|650|750|850)|orange-450)\b/')
        ->not->toContain('cf5c2a')
        ->not->toMatch('/\b(?:bg|text|border|ring|from|to|via|divide|placeholder)-orange-\d/')
        ->not->toMatch('/\b(?:bg|text|border|ring|from|to|via|divide|placeholder)-gray-\d/');
})->with('brand screens');

// The landing keeps its drawn city silhouettes (content, not icons); the screens restyled after it
// draw every icon with Lucide.
dataset('lucide-only screens', [
    'back link' => ['js/Components/Main/BackLink.jsx'],
    'page banner' => ['js/Components/Main/PageBanner.jsx'],
    'icon field' => ['js/Components/Main/IconField.jsx'],
    'auth shell' => ['js/Components/Main/AuthShell.jsx'],
    'login' => ['js/Pages/NewAuth/Login.jsx'],
    'register' => ['js/Pages/NewAuth/Register.jsx'],
    'city page' => ['js/Pages/Main/CityPage.jsx'],
    'city operators' => ['js/Pages/Main/CityOperatorsPage.jsx'],
    'researches' => ['js/Pages/Main/ResearchesPage.jsx'],
    'pagination' => ['js/Components/Main/Pagination.jsx'],
    'indicators' => ['js/Pages/Main/IndicatorsPage.jsx'],
]);

it('draws the icons of the brand screens only with Lucide', function (string $file) {
    expect(file_get_contents(resource_path($file)))->not->toContain('<svg');
})->with('lucide-only screens');

it('ties the label of a public form field to its input and the error to the field', function () {
    $source = file_get_contents(resource_path('js/Components/Main/IconField.jsx'));

    expect($source)
        ->toContain('<label htmlFor={id}')
        ->toContain('id={id}')
        ->toContain('aria-describedby={error ? errorId : undefined}')
        ->toMatch('/<\/div>\s*\{error && \(\s*<p id=\{errorId\}/');
});

it('draws the "Voltar" link of the inner pages with readable tokens on both backgrounds', function () {
    $source = file_get_contents(resource_path('js/Components/Main/BackLink.jsx'));

    expect($source)
        ->toContain('text-ink-muted')
        ->toContain('dark:text-ink-dark-muted')
        ->toContain('text-primary-200')
        ->toContain('min-h-[44px]')
        ->toContain('focus-visible:ring-2')
        ->not->toContain('history')
        ->not->toContain('navigate(-1)');
});

it('gives every light background a dark pair', function (string $file) {
    $source = file_get_contents(resource_path($file));

    $lightBackgrounds = array_filter(
        jsxStringLiterals($source),
        fn (string $literal) => preg_match('/(?<![:\w-])bg-(?:white|surface(?:-muted)?)(?![\w-])/', $literal) === 1,
    );

    $unpaired = array_filter($lightBackgrounds, fn (string $literal) => ! str_contains($literal, 'dark:bg-'));

    expect($unpaired)->toBe([]);
})->with('brand screens');

it('builds the landing with the shared section heading and the display font', function () {
    $landing = file_get_contents(resource_path('js/Pages/Main/LandingPage.jsx'));
    $heading = file_get_contents(resource_path('js/Components/Main/SectionHeading.jsx'));

    expect($landing)
        ->toContain('import SectionHeading from "@/Components/Main/SectionHeading";')
        ->toContain('font-display')
        ->and(substr_count($landing, '<SectionHeading'))->toBe(5)
        ->and($heading)->toContain('font-display');

    foreach (['inicio', 'observatorio', 'equipe', 'municipios', 'indicadores', 'publicacoes', 'contato'] as $section) {
        expect($landing)->toContain("id=\"{$section}\"");
    }
});

it('names the newsletter subtitle with a color in both themes', function () {
    $landing = file_get_contents(resource_path('js/Pages/Main/LandingPage.jsx'));

    expect($landing)->toMatch('/<p className="[^"]*text-ink-muted[^"]*dark:text-ink-dark-muted[^"]*">Inscreva-se em nossa newsletter/');
});

it('shows the Dashboard button to admins and managers only, and labels the theme toggle', function () {
    $source = file_get_contents(resource_path('js/Components/Main/TopBar.jsx'));

    expect($source)
        ->not->toContain("'Admin'")
        ->toContain("(user.role === 'admin' || user.role === 'manager') &&")
        ->toMatch('/onClick=\{toggleTheme\}[\s\S]{0,400}aria-label=/');
});

it('gives every link and button of the top menu a visible focus ring', function () {
    $source = file_get_contents(resource_path('js/Components/Main/TopBar.jsx'));

    foreach (jsxStringLiterals($source) as $literal) {
        if (str_contains($literal, 'focus:outline-none')) {
            expect($literal)->toContain('focus-visible:ring-2');
        }
    }

    expect($source)->toContain('className={`${navLinkClass}');
});

it('builds login and register on the shared auth card and fields, with the credential error under the e-mail', function () {
    $login = file_get_contents(resource_path('js/Pages/NewAuth/Login.jsx'));
    $register = file_get_contents(resource_path('js/Pages/NewAuth/Register.jsx'));

    foreach ([$login, $register] as $page) {
        expect($page)
            ->toContain('<AuthShell')
            ->toContain('<IconField')
            ->toContain('disabled={processing}')
            ->toContain('Loader2');
    }

    expect($login)
        ->toMatch('/id="email"[\s\S]{0,400}error=\{errors\.email\}/')
        ->toContain("post(route('loginSubmit'))")
        ->and($register)
        ->toContain("post(route('registerSubmit'))")
        ->toContain('grid-cols-1 sm:grid-cols-2');

    foreach (['first_name', 'last_name', 'email', 'password', 'password_confirmation'] as $field) {
        expect($register)->toContain("error={errors.{$field}}");
    }
});

it('renders the login and register pages', function (string $uri, string $component) {
    $this->get($uri)->assertOk()->assertInertia(fn ($page) => $page->component($component));
})->with([
    'login' => ['/login', 'NewAuth/Login'],
    'register' => ['/register', 'NewAuth/Register'],
]);

it('draws the city map marker in the logo orange and builds the city page on the shared heading', function () {
    $source = file_get_contents(resource_path('js/Pages/Main/CityPage.jsx'));

    expect($source)
        ->toContain('background-color: #E26739')
        ->not->toContain('#cf5c2a')
        ->not->toContain('#9c4b2a')
        ->toContain('import SectionHeading from "@/Components/Main/SectionHeading";')
        ->and(substr_count($source, '<SectionHeading'))->toBe(5)
        ->and($source)->toMatch('/<h1 className="font-display[^"]*">\s*\{city\.name\}/')
        ->toContain('aria-label="Voltar para Municípios"');
});

it('keeps the map items, their keys and the event date expression of the city page as they were', function () {
    $source = file_get_contents(resource_path('js/Pages/Main/CityPage.jsx'));

    expect($source)
        ->toContain('const spotsWithCoords = (city.spots || []).filter(s => s.lat && s.lng && s.show).map(s => ({ ...s, key: `s-${s.public_id}` }));')
        ->toContain('const opsWithCoords = (city.operators || []).filter(o => o.lat && o.lng && o.show).map(o => ({ ...o, key: `o-${o.public_id}` }));')
        ->toContain("{new Date(event.start_date).toLocaleDateString('pt-BR')} {event.end_date !== event.start_date && ` - \${new Date(event.end_date).toLocaleDateString('pt-BR')}`}");
});

it('sends the inner pages back to a fixed origin with the shared "Voltar" link', function (string $file, string $component, string $origin) {
    $source = file_get_contents(resource_path($file));

    expect($source)
        ->toContain($component)
        ->toContain($origin)
        ->not->toContain('<ArrowLeft');
})->with([
    'city operators' => ['js/Pages/Main/CityOperatorsPage.jsx', '<PageBanner', "back={{ href: route('municipio'"],
    'researches' => ['js/Pages/Main/ResearchesPage.jsx', '<PageBanner', 'back={{ href: route("LandingPage")'],
    'indicators' => ['js/Pages/Main/IndicatorsPage.jsx', '<BackLink', "<BackLink href={route('LandingPage')}>"],
]);

/**
 * The admin panel in the brand style (ip8.0): the shared pieces, the frame, and the 19 screens.
 */
dataset('admin screens', [
    'admin styles' => ['js/Components/Admin/adminStyles.js'],
    'admin page header' => ['js/Components/Admin/PageHeader.jsx'],
    'admin panel' => ['js/Components/Admin/Panel.jsx'],
    'admin field' => ['js/Components/Admin/Field.jsx'],
    'admin submit button' => ['js/Components/Admin/SubmitButton.jsx'],
    'admin empty state' => ['js/Components/Admin/EmptyState.jsx'],
    'admin layout' => ['js/Components/Admin/AdminLayout.jsx'],
    'admin sidebar' => ['js/Components/Admin/Sidebar.jsx'],
    'last synced badge' => ['js/Components/Admin/LastSyncedBadge.jsx'],
    'dashboard' => ['js/Pages/Admin/DashboardPage.jsx'],
    'ibge data' => ['js/Pages/Admin/IbgeDataPage.jsx'],
    'cadastur data' => ['js/Pages/Admin/CadasturDataPage.jsx'],
    'caged data' => ['js/Pages/Admin/CagedDataPage.jsx'],
    'all spots' => ['js/Pages/Admin/AllSpotsPage.jsx'],
    'all providers' => ['js/Pages/Admin/AllTourismProvidersPage.jsx'],
    'all researchs' => ['js/Pages/Admin/AllResearchsPage.jsx'],
    'all managers' => ['js/Pages/Admin/AllManagersPage.jsx'],
    'all events' => ['js/Pages/Admin/AllEventsPage.jsx'],
    'spot create' => ['js/Pages/Admin/SpotCreatePage.jsx'],
    'spot edit' => ['js/Pages/Admin/SpotEditPage.jsx'],
    'provider create' => ['js/Pages/Admin/TourismProviderCreatePage.jsx'],
    'provider edit' => ['js/Pages/Admin/TourismProviderEditPage.jsx'],
    'research publish' => ['js/Pages/Admin/ResearchPublishPage.jsx'],
    'research edit' => ['js/Pages/Admin/ResearchEditPage.jsx'],
    'researcher create' => ['js/Pages/Admin/ResearcherCreatePage.jsx'],
    'manager create' => ['js/Pages/Admin/ManagerCreatePage.jsx'],
    'event form' => ['js/Components/Admin/EventForm.jsx'],
    'event create' => ['js/Pages/Admin/EventCreatePage.jsx'],
    'event edit' => ['js/Pages/Admin/EventEditPage.jsx'],
]);

it('paints the admin panel only with tokens and status colors', function (string $file) {
    $source = file_get_contents(resource_path($file));

    expect($source)
        ->not->toMatch('/\[#[0-9a-fA-F]{3,8}\]/')
        ->not->toMatch('/\b(?:gray-(?:150|250|350|450|550|650|750|850)|orange-450)\b/')
        ->not->toContain('cf5c2a')
        ->not->toContain('b34d20')
        ->not->toMatch('/\b(?:bg|text|border|ring|from|to|via|divide|placeholder|file:bg|file:text)-(?:gray|orange|blue|yellow)-\d/');
})->with('admin screens');

it('gives every light background of the admin panel a dark pair', function (string $file) {
    $source = file_get_contents(resource_path($file));

    $lightBackgrounds = array_filter(
        jsxStringLiterals($source),
        fn (string $literal) => preg_match('/(?<![:\w-])bg-(?:white|surface(?:-muted)?)(?![\w-])/', $literal) === 1,
    );

    $unpaired = array_filter($lightBackgrounds, fn (string $literal) => ! str_contains($literal, 'dark:bg-'));

    expect($unpaired)->toBe([]);
})->with('admin screens');

it('draws the icons of the admin panel only with Lucide', function (string $file) {
    expect(file_get_contents(resource_path($file)))->not->toContain('<svg');
})->with('admin screens');

it('builds the Tailwind classes of the plain .js style files', function () {
    expect(file_get_contents(base_path('tailwind.config.js')))->toContain("'./resources/js/**/*.js'");
});

it('applies the saved theme in the admin panel and labels its toggle', function () {
    $hook = file_get_contents(resource_path('js/Components/useTheme.js'));
    $layout = file_get_contents(resource_path('js/Components/Admin/AdminLayout.jsx'));
    $sidebar = file_get_contents(resource_path('js/Components/Admin/Sidebar.jsx'));

    expect($hook)
        ->toContain("typeof window !== 'undefined'")
        ->toContain("localStorage.getItem('theme')")
        ->toMatch("/useEffect\(\(\) => \{[\s\S]*documentElement[\s\S]*classList\.add\('dark'\)/")
        ->and($layout)->toContain('useTheme()')
        ->and($sidebar)
        ->toMatch('/onClick=\{toggleTheme\}[\s\S]{0,200}aria-label=\{themeLabel\}/')
        ->toContain('sr-only md:not-sr-only')
        ->toContain('min-h-[44px]')
        ->toContain("aria-current={active ? 'page' : undefined}");
});

it('shows the server flash message on top of every admin screen', function () {
    $layout = file_get_contents(resource_path('js/Components/Admin/AdminLayout.jsx'));

    expect($layout)
        ->toContain('flash?.message || flash?.success')
        ->toMatch('/role="status"[\s\S]{0,400}\{success\}/')
        ->toMatch('/role="alert"[\s\S]{0,400}\{flash\.error\}/');
});

it('ties the label of an admin field to its control and the error to the field', function () {
    $field = file_get_contents(resource_path('js/Components/Admin/Field.jsx'));
    $button = file_get_contents(resource_path('js/Components/Admin/SubmitButton.jsx'));

    expect($field)
        ->toContain('<label htmlFor={id}')
        ->toContain("'aria-describedby': error ? errorId : undefined")
        ->toContain("'aria-invalid': error ? true : undefined")
        ->toMatch('/\{control\}[\s\S]*\{error && \(\s*<p id=\{errorId\}/')
        ->and($button)
        ->toContain('type="submit"')
        ->toContain('disabled={processing}')
        ->toContain('Loader2');
});

it('sends every admin form through the shared submit button', function (string $file) {
    $source = file_get_contents(resource_path($file));

    expect($source)
        ->toContain('<SubmitButton')
        ->not->toContain('type="submit"');
})->with([
    'js/Pages/Admin/IbgeDataPage.jsx',
    'js/Pages/Admin/CadasturDataPage.jsx',
    'js/Pages/Admin/CagedDataPage.jsx',
    'js/Pages/Admin/SpotCreatePage.jsx',
    'js/Pages/Admin/SpotEditPage.jsx',
    'js/Pages/Admin/TourismProviderCreatePage.jsx',
    'js/Pages/Admin/TourismProviderEditPage.jsx',
    'js/Pages/Admin/ResearchPublishPage.jsx',
    'js/Pages/Admin/ResearchEditPage.jsx',
    'js/Pages/Admin/ResearcherCreatePage.jsx',
    'js/Pages/Admin/ManagerCreatePage.jsx',
    'js/Pages/Admin/EventCreatePage.jsx',
    'js/Pages/Admin/EventEditPage.jsx',
]);

it('renders the admin screens in the brand style', function (string $routeName, string $component) {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->get(route($routeName))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
})->with([
    'dashboard' => ['AdminDashboardPage', 'Admin/DashboardPage'],
    'ibge' => ['AdminDataIBGEPage', 'Admin/IbgeDataPage'],
    'cadastur' => ['AdminDataCadasturPage', 'Admin/CadasturDataPage'],
    'caged' => ['AdminDataCAGEDPage', 'Admin/CagedDataPage'],
    'spots' => ['AllSpotsPage', 'Admin/AllSpotsPage'],
    'providers' => ['AllTourismProvidersPage', 'Admin/AllTourismProvidersPage'],
    'researchs' => ['AllResearchsPage', 'Admin/AllResearchsPage'],
    'managers' => ['AllManagersPage', 'Admin/AllManagersPage'],
    'events' => ['AllEventsPage', 'Admin/AllEventsPage'],
    'spot create' => ['SpotCreatePage', 'Admin/SpotCreatePage'],
    'provider create' => ['CreateTourismProviderPage', 'Admin/TourismProviderCreatePage'],
    'research publish' => ['ResearchPublishPage', 'Admin/ResearchPublishPage'],
    'manager create' => ['ManagerCreatePage', 'Admin/ManagerCreatePage'],
    'event create' => ['EventCreatePage', 'Admin/EventCreatePage'],
]);

it('renders the panel screens a city manager uses in the brand style', function (string $routeName, string $component) {
    $city = City::create([
        'name' => 'Agudo',
        'codigo_ibge' => '4300109',
        'is_quarta_colonia' => true,
        'region' => 'Quarta Colônia',
        'populational_growth' => 0.5,
        'populational_density' => 20.0,
        'area' => 300.0,
    ]);
    $manager = User::factory()->create(['role' => 'manager', 'city_id' => $city->id]);

    $this->actingAs($manager)->get(route($routeName))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
})->with([
    'dashboard' => ['AdminDashboardPage', 'Admin/DashboardPage'],
    'events' => ['AllEventsPage', 'Admin/AllEventsPage'],
]);

it('lets the native date picker follow the dark theme in the admin fields', function () {
    expect(file_get_contents(resource_path('js/Components/Admin/adminStyles.js')))->toContain('dark:[color-scheme:dark]');
});

it('keeps the table header of an empty spots or events list', function (string $file, string $list) {
    $source = file_get_contents(resource_path("js/Pages/Admin/{$file}.jsx"));

    expect($source)
        ->toContain("{{$list}.length > 0 ? {$list}.map(")
        ->toContain('<thead className={thead}>')
        ->toMatch('/<td colSpan="\d">\s*<EmptyState/');
})->with([
    ['AllSpotsPage', 'spots'],
    ['AllEventsPage', 'events'],
]);

it('labels every admin form field through the shared field', function (string $file) {
    expect(file_get_contents(resource_path($file)))->toContain('<Field');
})->with([
    'js/Pages/Admin/SpotCreatePage.jsx',
    'js/Pages/Admin/SpotEditPage.jsx',
    'js/Pages/Admin/TourismProviderCreatePage.jsx',
    'js/Pages/Admin/TourismProviderEditPage.jsx',
    'js/Pages/Admin/ResearchPublishPage.jsx',
    'js/Pages/Admin/ResearchEditPage.jsx',
    'js/Pages/Admin/ResearcherCreatePage.jsx',
    'js/Pages/Admin/ManagerCreatePage.jsx',
    'js/Components/Admin/EventForm.jsx',
]);

it('sends the admin create and edit screens back to their list by a fixed link', function (string $file, string $origin) {
    $source = file_get_contents(resource_path("js/Pages/Admin/{$file}.jsx"));

    expect($source)
        ->toContain('<PageHeader')
        ->toContain("back={{ href: {$origin}")
        ->not->toContain('history')
        ->not->toContain('navigate(-1)');
})->with([
    ['SpotCreatePage', "route('AllSpotsPage')"],
    ['SpotEditPage', "route('AllSpotsPage')"],
    ['TourismProviderCreatePage', "route('AllTourismProvidersPage')"],
    ['TourismProviderEditPage', "route('AllTourismProvidersPage')"],
    ['ResearchPublishPage', "'/admin/research/all?tab=pesquisas'"],
    ['ResearchEditPage', "'/admin/research/all?tab=pesquisas'"],
    ['ResearcherCreatePage', "'/admin/research/all?tab=researchers'"],
    ['ManagerCreatePage', 'route("AllManagersPage")'],
    ['EventCreatePage', "route('AllEventsPage')"],
    ['EventEditPage', "route('AllEventsPage')"],
]);
