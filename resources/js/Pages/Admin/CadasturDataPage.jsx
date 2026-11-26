import AdminLayout from "@/Components/Admin/AdminLayout";
import LastSyncedBadge from "@/Components/Admin/LastSyncedBadge";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

export default function CadasturDataPage({ lastSyncedAt }) {
    const {post, processing} = useForm();
    const {post: postFeed, processing: processingFeed} = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarCadastur'));
    }

    function handleFeed(e) {
        e.preventDefault();
        postFeed(route('feedCitiesFromCadastur'));
    }

    return (
        <AdminLayout title="Dados CADASTUR">
            <PageHeader title="Sincronização de Dados CADASTUR" />
            <LastSyncedBadge lastSyncedAt={lastSyncedAt} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div className={`${card} p-6 flex flex-col`}>
                    <h2 className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Sincronizar com CADASTUR</h2>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-6 text-sm flex-1">
                        Busca os dados mais recentes diretamente da API do CADASTUR e salva no banco de dados.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <SubmitButton processing={processing} processingLabel="Sincronizando..." className="w-full py-3">
                            Sincronizar CADASTUR
                        </SubmitButton>
                    </form>
                </div>

                <div className={`${card} p-6 flex flex-col`}>
                    <h2 className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Gerar Provedores</h2>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-6 text-sm flex-1">
                        Lê as empresas sincronizadas do CADASTUR e as cadastra automaticamente como Provedores Turísticos (evitando duplicatas).
                    </p>
                    <form onSubmit={handleFeed}>
                        <SubmitButton processing={processingFeed} processingLabel="Gerando..." variant="outline" className="w-full py-3">
                            Gerar Provedores Turísticos
                        </SubmitButton>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
