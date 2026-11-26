import AdminLayout from "@/Components/Admin/AdminLayout";
import EmptyState from "@/Components/Admin/EmptyState";
import PageHeader from "@/Components/Admin/PageHeader";
import Panel from "@/Components/Admin/Panel";
import { accentButton, badge, table, tableWrap, tbody, td, tdStrong, th, thead, tr } from "@/Components/Admin/adminStyles";
import { Link } from "@inertiajs/react";
import { MapPin, UserPlus, Users } from "lucide-react";

/**
 * City managers. `managers`: [{ public_id, first_name, last_name, email, city: { public_id, name } | null }].
 */
export default function AllManagersPage({ managers = [] }) {
    const newManager = (
        <Link href={route("ManagerCreatePage")} className={accentButton}>
            <UserPlus size={18} aria-hidden="true" />
            Novo gestor
        </Link>
    );

    return (
        <AdminLayout title="Gestores">
            <PageHeader
                title="Gestores municipais"
                icon={Users}
                subtitle="Cada gestor cuida do painel só do município dele."
                actions={newManager}
            />

            <Panel>
                {managers.length > 0 ? (
                    <div className={tableWrap}>
                        <table className={table}>
                            <thead className={thead}>
                                <tr>
                                    <th className={th}>Nome</th>
                                    <th className={th}>E-mail</th>
                                    <th className={th}>Município</th>
                                </tr>
                            </thead>
                            <tbody className={tbody}>
                                {managers.map((manager) => (
                                    <tr key={manager.public_id} className={tr}>
                                        <td className={`${tdStrong} whitespace-nowrap`}>
                                            {manager.first_name} {manager.last_name}
                                        </td>
                                        <td className={`${td} whitespace-nowrap`}>{manager.email}</td>
                                        <td className={`${td} whitespace-nowrap`}>
                                            {manager.city ? (
                                                <span className="inline-flex items-center gap-1 text-ink dark:text-ink-dark">
                                                    <MapPin size={14} className="text-accent" aria-hidden="true" />
                                                    {manager.city.name}
                                                </span>
                                            ) : (
                                                <span className={badge.accent}>
                                                    Sem município — não entra no painel
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={Users} message="Nenhum gestor cadastrado ainda." action={newManager} />
                )}
            </Panel>
        </AdminLayout>
    );
}
