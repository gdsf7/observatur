import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm } from "@inertiajs/react";

export default function CagedDataPage() {
    const { post, processing } = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarCaged'));
    }

    return (
        <AdminLayout title="Dados CAGED">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Sincronização de Dados CAGED</h1>
            <div className="max-w-xl">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Sincronizar com CAGED</h2>
                    <p className="text-gray-600 mb-6 text-sm">
                        Busca as estatísticas de emprego (admissões, desligamentos e estoque de vagas) para os setores turísticos na região e salva no banco de dados.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="w-full px-6 py-3 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Sincronizando...' : 'Sincronizar CAGED'}
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
