import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';
import { createRequire } from 'node:module';

/**
 * Brand palette, taken from the pixels of public/images/logo_caminhos.png.
 * The values live in resources/css/brand-tokens.json, so the contrast test
 * (tests/Feature/BrandIdentityTest.php) reads the same colors Tailwind builds.
 * Guide with recipes for every screen: hub-governance/observatur/docs/features/identidade-visual.md
 *
 * Roles:
 * - primary   (petrol blue #1D5260, "Caminhos do Sul"): headings, links, main buttons, header, footer
 * - accent    (orange #E26739, outer arc): conversion CTAs, icons, underlines, details
 * - secondary (wine #9A3133, "Observatório de Turismo"): section labels, "Sair", details
 * - surface   (backgrounds): DEFAULT / muted in light mode, dark / dark-muted / dark-raised in dark mode
 * - ink       (text): DEFAULT / muted in light mode, dark / dark-muted in dark mode
 *
 * Each scale comes from hsl(H, S, L) with the hue and saturation of the logo color and only the
 * lightness varying (50:96 100:91 200:82 300:70 400:58 500:47 600:39 700:31 800:24 900:17 950:10).
 * The exact logo hex replaces the step closest to its lightness and is the DEFAULT:
 * primary at 800, accent at 400, secondary at 600 (the same construction as Mercado Forte).
 *
 * Contrast (WCAG AA, 4.5:1 for text):
 * - White text only on primary DEFAULT/700+, secondary DEFAULT/500+, accent-600+.
 *   Never on the accent DEFAULT (3.37:1): use accent-600 for orange buttons.
 * - Brand text on light surfaces: primary DEFAULT, secondary DEFAULT, accent-700.
 * - Brand text on dark surfaces: primary-300, accent-300, secondary-300.
 * - The accent DEFAULT is fine for icons and other non-text details.
 * - Status colors (success, error) stay Tailwind's green/red: the palette has no status token.
 *
 * Do not use Tailwind's orange-*, green-* or arbitrary hex for brand colors.
 */
const brand = createRequire(import.meta.url)('./resources/css/brand-tokens.json');

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
        './resources/js/**/*.js',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
                display: ['Quicksand', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                primary: brand.primary,
                accent: brand.accent,
                secondary: brand.secondary,
                surface: brand.surface,
                ink: brand.ink,
            },
        },
    },

    plugins: [forms],
};
