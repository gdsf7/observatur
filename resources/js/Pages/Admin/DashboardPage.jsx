import AdminLayout from "@/Components/Admin/AdminLayout";

export default function DashboardPage() {
    return (
        <AdminLayout title="Dashboard">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Admin</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-gray-500 text-sm font-medium">Usuários</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">--</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-gray-500 text-sm font-medium">Pesquisas</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">--</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-gray-500 text-sm font-medium">Provedores Turísticos</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">--</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-gray-500 text-sm font-medium">Dados Sincronizados</h3>
                    <p className="text-3xl font-bold text-gray-800 mt-2">--</p>
                </div>
            </div>
        </AdminLayout>
    );
}
