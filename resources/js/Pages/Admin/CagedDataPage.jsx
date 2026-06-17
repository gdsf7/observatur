import AdminLayout from "@/Components/Admin/AdminLayout";

export default function CagedDataPage() {
    return (
        <AdminLayout title="Dados CAGED">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Sincronização de Dados CAGED</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-xl">
                <p className="text-gray-600 mb-6">
                    A integração com o CAGED ainda está em desenvolvimento. Em breve você poderá sincronizar estes dados por aqui.
                </p>
                <button 
                    disabled
                    className="px-6 py-3 bg-gray-300 text-gray-500 rounded-lg font-medium shadow-sm cursor-not-allowed"
                >
                    Em Breve
                </button>
            </div>
        </AdminLayout>
    );
}
