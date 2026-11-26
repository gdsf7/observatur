import { Link, usePage } from "@inertiajs/react";
import logo_caminhos from "../../../../public/images/logo_caminhos.png";
import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";

const navLinkClass =
    "relative py-1 text-ink hover:text-primary dark:text-ink-dark dark:hover:text-primary-300 transition duration-200 " +
    "after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-0 after:rounded-full after:bg-accent after:transition-all after:duration-200 " +
    "hover:after:w-full focus-visible:after:w-full rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark";

const buttonBase =
    "px-4 py-2 md:px-5 md:py-2.5 rounded-xl font-semibold text-sm transition duration-200 shadow-sm " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface dark:focus-visible:ring-offset-surface-dark";

const outlineButtonClass = `${buttonBase} bg-surface text-primary border border-primary-200 hover:bg-primary-50 hover:border-primary dark:bg-surface-dark-muted dark:text-primary-200 dark:border-primary-900 dark:hover:bg-surface-dark-raised dark:hover:border-primary-700`;

export default function TopBar() {
    const { auth } = usePage().props;
    const user = auth?.user;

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

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-surface/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-primary-100 dark:border-primary-900 shadow-sm transition-colors duration-300">
            <div className="max-w-[1700px] h-20 mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-16">

                <Link href="/" className="flex-shrink-0 rounded-xl dark:bg-white dark:px-2 dark:py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <img
                        src={logo_caminhos}
                        alt="Logo Caminhos do Sul"
                        className="h-12 sm:h-14 w-auto object-contain"
                    />
                </Link>

                <div className="flex items-center gap-x-6 lg:gap-x-8 font-display font-semibold text-sm lg:text-base">
                    <Link href="/#inicio" className={`${navLinkClass} hidden md:block`}>
                        Início
                    </Link>
                    <Link href="/#observatorio" className={`${navLinkClass} hidden md:block`}>
                        O Observatório
                    </Link>
                    <Link href="/#municipios" className={`${navLinkClass} hidden md:block`}>
                        Municípios
                    </Link>
                    <Link href="/#indicadores" className={`${navLinkClass} hidden lg:block`}>
                        Indicadores
                    </Link>
                    <Link href="/#publicacoes" className={`${navLinkClass} hidden lg:block`}>
                        Publicações
                    </Link>
                    <Link href="/#contato" className={`${navLinkClass} hidden lg:block`}>
                        Contato
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3 md:ml-2 md:pl-6 md:border-l border-primary-100 dark:border-primary-900 font-sans">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="p-3 md:p-2 text-primary dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-surface-dark-raised rounded-xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            title="Alternar tema"
                            aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
                        >
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>

                        {user ? (
                            <>
                                {(user.role === 'admin' || user.role === 'manager') && (
                                    <Link
                                        href={route('AdminDashboardPage')}
                                        className={`${buttonBase} bg-primary hover:bg-primary-900 text-white dark:bg-primary-700 dark:hover:bg-primary hidden md:block`}
                                    >
                                        Dashboard
                                    </Link>
                                )}
                                <Link
                                    href={route('my-profile')}
                                    className={outlineButtonClass}
                                >
                                    Meu Perfil
                                </Link>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="px-3 py-3 md:py-2 rounded-xl font-semibold text-sm text-secondary hover:bg-secondary-50 dark:text-secondary-300 dark:hover:bg-surface-dark-raised transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                >
                                    Sair
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className={outlineButtonClass}
                                >
                                    Entrar
                                </Link>
                                <Link
                                    href={route('register')}
                                    className={`${buttonBase} bg-accent-600 hover:bg-accent-700 text-white`}
                                >
                                    Cadastrar
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
