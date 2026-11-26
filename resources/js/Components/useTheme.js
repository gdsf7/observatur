import { useEffect, useState } from "react";

/**
 * The saved light/dark theme: read from localStorage, applied as the `dark` class on <html>,
 * and saved again when it changes. The same logic the public TopBar runs, for the admin panel.
 *
 * @returns {{ theme: 'light'|'dark', toggleTheme: () => void }}
 */
export default function useTheme() {
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') || 'light';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return { theme, toggleTheme };
}
