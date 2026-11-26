import { Link, usePage } from "@inertiajs/react";
import logo_caminhos from "../../../../public/images/logo_caminhos.png";

export default function Sidebar() {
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
        { name: 'Dashboard', path: '/admin/dashboard', routeName: 'AdminDashboardPage', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { name: 'Dados IBGE', superOnly: true, path: '/admin/data/ibge', routeName: 'AdminDataIBGEPage', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
        { name: 'Dados CADASTUR', superOnly: true, path: '/admin/data/cadastur', routeName: 'AdminDataCadasturPage', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
        { name: 'Dados CAGED', superOnly: true, path: '/admin/data/caged', routeName: 'AdminDataCAGEDPage', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
        { name: 'Pesquisas e Pesquisadores', path: '/admin/research/all', routeName: 'AllResearchsPage', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
        { name: 'Pontos Turísticos', path: '/admin/spot/all', routeName: 'AllSpotsPage', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
        { name: 'Eventos', path: '/admin/event', routeName: 'AllEventsPage', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { name: 'Gestores', superOnly: true, path: '/admin/manager', routeName: 'AllManagersPage', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
        { name: 'Provedores Turísticos', path: '/admin/tourism-provider/all', routeName: 'AllTourismProvidersPage', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0 shadow-sm">
            <div className="h-20 flex items-center justify-center border-b border-gray-200 px-6 shrink-0">
                <Link href="/">
                    <img 
                        src={logo_caminhos} 
                        alt="Logo" 
                        className="h-12 w-auto object-contain"
                    />
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-1 px-3">
                    {navItems.filter((item) => isAdmin || !item.superOnly).map((item) => (
                        <li key={item.name}>
                            <Link
                                href={route(item.routeName, item.routeParams || {})}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors duration-200 ${
                                    isActive(item.path) 
                                        ? 'bg-[#cf5c2a] text-white' 
                                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`}
                            >
                                <svg 
                                    className="w-5 h-5 shrink-0" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24" 
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                </svg>
                                {item.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="p-4 border-t border-gray-200 shrink-0">
                <Link 
                    href="/"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
                >
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Voltar ao Site
                </Link>
            </div>
        </aside>
    );
}
