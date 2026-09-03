import AdminLayout from "@/Components/Admin/AdminLayout";
import LastSyncedBadge from "@/Components/Admin/LastSyncedBadge";
import { useForm } from "@inertiajs/react";

export default function IbgeDataPage({ lastSyncedAt }) {
    const {post, processing} = useForm();
    const {post: postFeed, processing: processingFeed} = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarIBGE'));
    }

    function handleFeed(e) {
        e.preventDefault();
        postFeed(route('feedCitiesFromIbge'));
    }

    return (
        <AdminLayout title="Dados IBGE">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Sincronização de Dados IBGE</h1>
            <LastSyncedBadge lastSyncedAt={lastSyncedAt} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Sincronizar com IBGE</h2>
                    <p className="text-gray-600 mb-6 text-sm">
                        Busca os dados mais recentes diretamente da API do IBGE e salva no banco de dados.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="w-full px-6 py-3 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Sincronizando...' : 'Sincronizar IBGE'}
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Alimentar Cidades</h2>
                    <p className="text-gray-600 mb-6 text-sm">
                        Atualiza os dados demográficos das cidades no sistema com base nos dados do IBGE que já estão no banco.
                    </p>
                    <form onSubmit={handleFeed}>
                        <button 
                            type="submit" 
                            disabled={processingFeed}
                            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processingFeed ? 'Alimentando...' : 'Alimentar Cidades'}
                        </button>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}