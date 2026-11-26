import AdminLayout from "@/Components/Admin/AdminLayout";
import EmptyState from "@/Components/Admin/EmptyState";
import PageHeader from "@/Components/Admin/PageHeader";
import Panel from "@/Components/Admin/Panel";
import { accentButton, badge, dangerAction, successAction, table, tableWrap, tbody, td, tdStrong, textAction, th, thead, tr } from "@/Components/Admin/adminStyles";
import { Link, router } from "@inertiajs/react";
import { Store } from "lucide-react";

export default function AllTourismProvidersPage({ providers }) {
    return (
        <AdminLayout title="Provedores Turísticos">
            <PageHeader
                title="Provedores Turísticos"
                actions={(
                    <Link href={route('CreateTourismProviderPage')} className={accentButton}>
                        Novo Provedor
                    </Link>
                )}
            />

            <Panel>
                {providers && providers.length > 0 ? (
                    <div className={tableWrap}>
                        <table className={table}>
                            <thead className={thead}>
                                <tr>
                                    <th scope="col" className={th}>Nome</th>
                                    <th scope="col" className={th}>Cidade</th>
                                    <th scope="col" className={th}>Tipo</th>
                                    <th scope="col" className={th}>CNPJ</th>
                                    <th scope="col" className={th}>Status</th>
                                    <th scope="col" className={th}>Mapa</th>
                                    <th scope="col" className={`${th} text-right`}>Ações</th>
                                </tr>
                            </thead>
                            <tbody className={tbody}>
                                {providers.map((provider) => (
                                    <tr key={provider.public_id} className={tr}>
                                        <td className={`${tdStrong} whitespace-nowrap`}>{provider.name}</td>
                                        <td className={`${td} whitespace-nowrap`}>{provider.city?.name || 'N/A'}</td>
                                        <td className={`${td} whitespace-nowrap`}>{provider.type}</td>
                                        <td className={`${td} whitespace-nowrap`}>{provider.cnpj || '-'}</td>
                                        <td className={`${td} whitespace-nowrap`}>
                                            {provider.is_active ? (
                                                <span className={badge.success}>Ativo</span>
                                            ) : (
                                                <span className={badge.danger}>Inativo</span>
                                            )}
                                        </td>
                                        <td className={`${td} whitespace-nowrap`}>
                                            {provider.show ? (
                                                <span className={badge.success}>Visível</span>
                                            ) : (
                                                <span className={badge.neutral}>Oculto</span>
                                            )}
                                        </td>
                                        <td className={`${td} whitespace-nowrap text-right text-sm`}>
                                            <div className="flex justify-end items-center gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(route(provider.show ? 'hideTourismProvider' : 'showTourismProvider'), { public_id: provider.public_id }, { preserveScroll: true })}
                                                    className={textAction}
                                                >
                                                    {provider.show ? 'Ocultar do mapa' : 'Mostrar no mapa'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(route(provider.is_active ? 'rejectTourismProvider' : 'approveTourismProvider'), { public_id: provider.public_id }, { preserveScroll: true })}
                                                    className={provider.is_active ? dangerAction : successAction}
                                                >
                                                    {provider.is_active ? 'Rejeitar' : 'Aprovar'}
                                                </button>
                                                <Link href={route('EditTourismProviderPage', provider.public_id)} className={textAction}>Editar</Link>
                                                <Link
                                                    href={route('deleteTourismProvider', provider.public_id)}
                                                    method="delete"
                                                    as="button"
                                                    className={dangerAction}
                                                    onClick={(e) => {
                                                        if (!confirm('Tem certeza que deseja excluir este provedor?')) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    Excluir
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={Store} message="Nenhum provedor turístico cadastrado no momento." />
                )}
            </Panel>
        </AdminLayout>
    );
}
