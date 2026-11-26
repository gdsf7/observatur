import { Link, usePage } from "@inertiajs/react";
import logo_caminhos from "../../../../public/images/logo_caminhos.png";
import {
    ArrowLeft,
    BarChart3,
    Briefcase,
    Building2,
    CalendarDays,
    FileText,
    LayoutDashboard,
    MapPin,
    Moon,
    Store,
    Sun,
    Users,
} from "lucide-react";

const itemBase =
    "flex items-center justify-center md:justify-start gap-3 min-h-[44px] px-3 py-2.5 rounded-xl font-medium transition-colors duration-200 " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const itemIdle =
    "text-ink-muted hover:bg-primary-50 hover:text-primary dark:text-ink-dark-muted dark:hover:bg-surface-dark-raised dark:hover:text-primary-300";

const itemActive = "bg-primary text-white dark:bg-primary-700";

/**
 * Side menu of the admin panel. Props: theme ('light' | 'dark') and toggleTheme, from AdminLayout.
 * Below md it is a 64px column of icons; each item's name stays in the HTML (sr-only) and in its title.
 */
export default function Sidebar({ theme, toggleTheme }) {
    const { url, props } = usePage();
    // A city manager sees the shared panel; the external data screens and the managers screen are the admin's.
    const isAdmin = props.auth?.user?.role === 'admin';

    const isActive = (path) => {
        if (path.includes('?')) {
            return url === path || url.includes(path);
        }
        return url.startsWith(path);
    };

    const navItems = [
        { name: 'Dashboard', path: '/admin/dashboard', routeName: 'AdminDashboardPage', icon: LayoutDashboard },
        { name: 'Dados IBGE', superOnly: true, path: '/admin/data/ibge', routeName: 'AdminDataIBGEPage', icon: BarChart3 },
        { name: 'Dados CADASTUR', superOnly: true, path: '/admin/data/cadastur', routeName: 'AdminDataCadasturPage', icon: Building2 },
        { name: 'Dados CAGED', superOnly: true, path: '/admin/data/caged', routeName: 'AdminDataCAGEDPage', icon: Briefcase },
        { name: 'Pesquisas e Pesquisadores', path: '/admin/research/all', routeName: 'AllResearchsPage', icon: FileText },
        { name: 'Pontos Turísticos', path: '/admin/spot/all', routeName: 'AllSpotsPage', icon: MapPin },
        { name: 'Eventos', path: '/admin/event', routeName: 'AllEventsPage', icon: CalendarDays },
        { name: 'Gestores', superOnly: true, path: '/admin/manager', routeName: 'AllManagersPage', icon: Users },
        { name: 'Provedores Turísticos', path: '/admin/tourism-provider/all', routeName: 'AllTourismProvidersPage', icon: Store },
    ];

    const isDark = theme === 'dark';
    const ThemeIcon = isDark ? Sun : Moon;
    const themeLabel = isDark ? 'Ativar tema claro' : 'Ativar tema escuro';

    return (
        <aside className="w-16 md:w-64 shrink-0 bg-surface dark:bg-surface-dark-muted border-r border-primary-100 dark:border-primary-900 flex flex-col h-screen sticky top-0 shadow-sm">
            <div className="h-20 flex items-center justify-center border-b border-primary-100 dark:border-primary-900 px-2 md:px-6 shrink-0">
                <Link href="/" className="rounded-xl dark:bg-white dark:px-2 dark:py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <img
                        src={logo_caminhos}
                        alt="Logo Caminhos do Sul"
                        className="h-8 md:h-12 w-auto object-contain"
                    />
                </Link>
            </div>

            <nav aria-label="Menu do painel" className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-1 px-2 md:px-3">
                    {navItems.filter((item) => isAdmin || !item.superOnly).map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);
                        return (
                            <li key={item.name}>
                                <Link
                                    href={route(item.routeName, item.routeParams || {})}
                                    title={item.name}
                                    aria-current={active ? 'page' : undefined}
                                    className={`${itemBase} ${active ? itemActive : itemIdle}`}
                                >
                                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                                    <span className="sr-only md:not-sr-only">{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="p-2 md:p-4 border-t border-primary-100 dark:border-primary-900 shrink-0 space-y-1">
                <button
                    type="button"
                    onClick={toggleTheme}
                    title={themeLabel}
                    aria-label={themeLabel}
                    className={`w-full ${itemBase} ${itemIdle}`}
                >
                    <ThemeIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline" aria-hidden="true">{isDark ? 'Tema claro' : 'Tema escuro'}</span>
                </button>
                <Link
                    href="/"
                    title="Voltar ao Site"
                    className={`${itemBase} ${itemIdle}`}
                >
                    <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="sr-only md:not-sr-only">Voltar ao Site</span>
                </Link>
            </div>
        </aside>
    );
}
