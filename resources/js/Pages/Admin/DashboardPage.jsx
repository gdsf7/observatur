import AdminLayout from "@/Components/Admin/AdminLayout";
import PageHeader from "@/Components/Admin/PageHeader";
import { card } from "@/Components/Admin/adminStyles";
import { Database, FileText, MapPin, Store, Users } from "lucide-react";

const cards = [
    { key: 'users', label: 'Usuários', icon: Users },
    { key: 'publications', label: 'Pesquisas', icon: FileText },
    { key: 'spots', label: 'Pontos Turísticos', icon: MapPin },
    { key: 'operators', label: 'Provedores Turísticos', icon: Store },
    { key: 'synced_records', label: 'Registros Sincronizados', icon: Database },
];

export default function DashboardPage({ stats }) {
    const formatNumber = (num) => {
        if (num === null || num === undefined) return '--';
        return Number(num).toLocaleString('pt-BR');
    };

    return (
        <AdminLayout title="Dashboard">
            <PageHeader title="Dashboard Admin" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {cards
                    // A city manager's dashboard sends null for the counts that have no city.
                    .filter((item) => stats?.[item.key] !== null)
                    .map((item) => {
                        const Icon = item.icon;
                        return (
                            <div key={item.key} className={`${card} p-6`}>
                                <span className="w-11 h-11 rounded-xl bg-accent-50 dark:bg-primary-900 flex items-center justify-center">
                                    <Icon className="w-6 h-6 text-accent-700 dark:text-accent" aria-hidden="true" />
                                </span>
                                <h3 className="mt-4 text-sm font-semibold text-ink-muted dark:text-ink-dark-muted">{item.label}</h3>
                                <p className="mt-1 font-display text-3xl font-bold text-primary dark:text-ink-dark">{formatNumber(stats?.[item.key])}</p>
                            </div>
                        );
                    })}
            </div>
        </AdminLayout>
    );
}
