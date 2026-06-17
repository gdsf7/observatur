import AdminLayout from "@/Components/Admin/AdminLayout";

export default function AllTourismProvidersPage() {
    return (
        <AdminLayout title="Provedores Turísticos">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Provedores Turísticos</h1>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 text-center text-gray-500 py-10">
                    <p>Nenhum provedor turístico encontrado no momento.</p>
                </div>
            </div>
        </AdminLayout>
    );
}
