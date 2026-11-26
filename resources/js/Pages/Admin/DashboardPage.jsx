import AdminLayout from "@/Components/Admin/AdminLayout";

const cards = [
    { key: 'users', label: 'Usuários' },
    { key: 'publications', label: 'Pesquisas' },
    { key: 'spots', label: 'Pontos Turísticos' },
    { key: 'operators', label: 'Provedores Turísticos' },
    { key: 'synced_records', label: 'Registros Sincronizados' },
];

export default function DashboardPage({ stats }) {
    const formatNumber = (num) => {
        if (num === null || num === undefined) return '--';
        return Number(num).toLocaleString('pt-BR');
    };

    return (
        <AdminLayout title="Dashboard">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Admin</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {cards
                    // A city manager's dashboard sends null for the counts that have no city.
                    .filter((card) => stats?.[card.key] !== null)
                    .map((card) => (
                        <div key={card.key} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-gray-500 text-sm font-medium">{card.label}</h3>
                            <p className="text-3xl font-bold text-gray-800 mt-2">{formatNumber(stats?.[card.key])}</p>
                        </div>
                    ))}
            </div>
        </AdminLayout>
    );
}
