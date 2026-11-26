import AdminLayout from "@/Components/Admin/AdminLayout";
import LastSyncedBadge from "@/Components/Admin/LastSyncedBadge";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

export default function CagedDataPage({ lastSyncedAt }) {
    const { post, processing } = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarCaged'));
    }

    return (
        <AdminLayout title="Dados CAGED">
            <PageHeader title="Sincronização de Dados CAGED" />
            <LastSyncedBadge lastSyncedAt={lastSyncedAt} />
            <div className="max-w-xl">
                <div className={`${card} p-6`}>
                    <h2 className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Sincronizar com CAGED</h2>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-6 text-sm">
                        Busca as estatísticas de emprego (admissões, desligamentos e estoque de vagas) para os setores turísticos na região e salva no banco de dados.
                    </p>
                    <form onSubmit={handleSubmit}>
                        <SubmitButton processing={processing} processingLabel="Sincronizando..." className="w-full py-3">
                            Sincronizar CAGED
                        </SubmitButton>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
