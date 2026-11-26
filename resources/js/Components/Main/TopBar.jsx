import { Link, usePage } from "@inertiajs/react";
import logo_caminhos from "../../../../public/images/logo_caminhos.png";
import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";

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
        <nav className="fixed top-0 left-0 w-full z-50 bg-gray-300 dark:bg-gray-800 backdrop-blur-sm shadow-md transition-all duration-300 opacity-95">
            <div className="max-w-[1700px] h-20 mx-auto flex items-center justify-between px-6 lg:px-16 py-3">
                
                <div>
                    <Link href="/">
                        <img 
                            src={logo_caminhos} 
                            alt="Logo Caminhos do Sul" 
                            className="h-16 md:h-14 w-auto object-contain"
                        />
                    </Link>
                </div>

                <div className="flex items-center gap-x-6 lg:gap-x-10 text-gray-900 dark:text-gray-100 font-semibold text-sm lg:text-base tracking-tight">
                    <Link href="/#inicio" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden md:block">
                        Início
                    </Link>
                    <Link href="/#observatorio" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden md:block">
                        O Observatório
                    </Link>
                    <Link href="/#municipios" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden md:block">
                        Municípios
                    </Link>
                    <Link href="/#indicadores" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden lg:block">
                        Indicadores
                    </Link>
                    <Link href="/#publicacoes" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden lg:block">
                        Publicações
                    </Link>
                    <Link href="/#contato" className="hover:text-[#cf5c2a] dark:hover:text-[#cf5c2a] transition duration-200 hidden lg:block">
                        Contato
                    </Link>
                    
                    <div className="flex items-center gap-3 ml-2 md:ml-4 md:pl-6 md:border-l border-gray-400 dark:border-gray-600">
                        <button 
                            onClick={toggleTheme} 
                            className="p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
                            title="Alternar Tema"
                        >
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>

                        {user ? (
                            <>
                                {(user.role === 'admin' || user.role === 'Admin' || user.role === 'manager') && (
                                    <Link 
                                        href={route('AdminDashboardPage')} 
                                        className="px-5 py-2 md:py-2.5 bg-gray-800 dark:bg-gray-900 text-white rounded-lg font-medium transition duration-300 shadow-sm hidden md:block"
                                    >
                                        Dashboard
                                    </Link>
                                )}
                                <Link 
                                    href={route('my-profile')} 
                                    className="px-5 py-2 md:py-2.5 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg font-medium transition duration-300 shadow-sm"
                                >
                                    Meu Perfil
                                </Link>
                                <Link 
                                    href={route('logout')} 
                                    method="post" 
                                    as="button" 
                                    className="px-5 py-2 md:py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition duration-300 shadow-sm"
                                >
                                    Sair
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link 
                                    href={route('login')} 
                                    className="px-5 py-2 md:py-2.5 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg font-medium transition duration-300 shadow-sm"
                                >
                                    Entrar
                                </Link>
                                <Link 
                                    href={route('register')} 
                                    className="px-5 py-2 md:py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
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