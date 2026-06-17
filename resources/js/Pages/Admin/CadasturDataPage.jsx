import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm } from "@inertiajs/react";

export default function CadasturDataPage() {
    const {post, processing} = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarCadastur'));
    }

    return (
        <AdminLayout title="Dados CADASTUR">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Sincronização de Dados CADASTUR</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-xl">
                <p className="text-gray-600 mb-6">
                    Mantenha os dados do CADASTUR atualizados em nossa base de dados. Clique no botão abaixo para iniciar a sincronização.
                </p>
                <form onSubmit={handleSubmit}>
                    <button 
                        type="submit" 
                        disabled={processing}
                        className="px-6 py-3 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                    >
                        {processing ? 'Sincronizando...' : 'Sincronizar CADASTUR'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}