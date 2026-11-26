/**
 * The admin panel's classes, one constant per recipe of the brand guide
 * (hub-governance/observatur/docs/features/identidade-visual.md), so the 19 panel screens share them.
 * Only brand tokens and the guide's status colors, every light background with its dark pair.
 */
const focusRing =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark";

export const card =
    "bg-surface dark:bg-surface-dark-raised rounded-2xl border border-primary-100 dark:border-primary-900 shadow-sm";

export const tableWrap = "overflow-x-auto";

export const table = "min-w-full text-left text-sm divide-y divide-primary-100 dark:divide-primary-900";

export const thead = "bg-primary-50 dark:bg-surface-dark";

export const th =
    "px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-primary-800 dark:text-primary-200";

export const tbody = "divide-y divide-primary-100 dark:divide-primary-900";

export const tr = "hover:bg-surface-muted dark:hover:bg-surface-dark transition-colors";

export const td = "px-6 py-4 text-ink-muted dark:text-ink-dark-muted";

export const tdStrong = "px-6 py-4 font-medium text-ink dark:text-ink-dark";

export const input =
    "w-full px-4 py-2.5 rounded-xl bg-surface dark:bg-surface-dark border border-primary-200 dark:border-primary-800 " +
    "text-ink placeholder:text-ink-muted dark:text-ink-dark dark:placeholder:text-ink-dark-muted dark:[color-scheme:dark] " +
    "focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent";

export const fileInput =
    "w-full text-sm text-ink-muted dark:text-ink-dark-muted file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 " +
    "file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-800 hover:file:bg-primary-100 " +
    "dark:file:bg-primary-900 dark:file:text-primary-200 dark:hover:file:bg-primary-800";

export const checkbox =
    "w-5 h-5 rounded border-primary-200 text-primary focus:ring-accent dark:border-primary-800 dark:bg-surface-dark";

export const label = "block text-sm font-semibold text-ink dark:text-ink-dark mb-1.5";

export const hint = "text-xs text-ink-muted dark:text-ink-dark-muted mb-2";

export const primaryButton =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-primary hover:bg-primary-900 text-white " +
    "dark:bg-primary-700 dark:hover:bg-primary transition disabled:opacity-60 disabled:cursor-not-allowed " + focusRing;

export const accentButton =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-accent-600 hover:bg-accent-700 text-white " +
    "transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed " + focusRing;

export const outlineButton =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-surface dark:bg-surface-dark-muted " +
    "text-primary border border-primary-200 hover:bg-primary-50 hover:border-primary dark:text-primary-200 dark:border-primary-900 " +
    "dark:hover:bg-surface-dark-raised transition disabled:opacity-60 disabled:cursor-not-allowed " + focusRing;

export const textAction =
    "font-semibold text-primary hover:text-accent-700 dark:text-primary-300 dark:hover:text-accent-300 rounded transition " + focusRing;

export const dangerAction =
    "font-semibold text-red-600 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200 rounded transition " + focusRing;

export const successAction =
    "font-semibold text-green-700 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 rounded transition " + focusRing;

export const iconAction =
    "inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-muted hover:text-primary hover:bg-primary-50 " +
    "dark:text-ink-dark-muted dark:hover:text-primary-300 dark:hover:bg-surface-dark transition " + focusRing;

export const iconDangerAction =
    "inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 " +
    "dark:text-ink-dark-muted dark:hover:text-red-300 dark:hover:bg-red-950/40 transition " + focusRing;

const badgeBase = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold";

export const badge = {
    neutral: `${badgeBase} bg-surface-muted text-ink-muted dark:bg-surface-dark dark:text-ink-dark-muted`,
    brand: `${badgeBase} bg-primary-50 text-primary-800 dark:bg-primary-900 dark:text-primary-200`,
    accent: `${badgeBase} bg-accent-50 text-accent-700 dark:bg-accent-950/40 dark:text-accent-300`,
    success: `${badgeBase} bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300`,
    danger: `${badgeBase} bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300`,
};
