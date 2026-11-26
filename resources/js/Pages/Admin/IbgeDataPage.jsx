import AdminLayout from "@/Components/Admin/AdminLayout";
import LastSyncedBadge from "@/Components/Admin/LastSyncedBadge";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card } from "@/Components/Admin/adminStyles";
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
            <PageHeader title="Sincronização de Dados IBGE" />
            <LastSyncedBadge lastSyncedAt={lastSyncedAt} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div className={`${card} p-6 flex flex-col`}>
                    <h2 className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Sincronizar com IBGE</h2>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-6 text-sm flex-1">
                        Busca os dados mais recentes diretamente da API do IBGE e salva no banco de dados.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <SubmitButton processing={processing} processingLabel="Sincronizando..." className="w-full py-3">
                            Sincronizar IBGE
                        </SubmitButton>
                    </form>
                </div>

                <div className={`${card} p-6 flex flex-col`}>
                    <h2 className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Alimentar Cidades</h2>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-6 text-sm flex-1">
                        Atualiza os dados demográficos das cidades no sistema com base nos dados do IBGE que já estão no banco.
                    </p>
                    <form onSubmit={handleFeed}>
                        <SubmitButton processing={processingFeed} processingLabel="Alimentando..." variant="outline" className="w-full py-3">
                            Alimentar Cidades
                        </SubmitButton>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
