import AdminLayout from "@/Components/Admin/AdminLayout";
import EmptyState from "@/Components/Admin/EmptyState";
import PageHeader from "@/Components/Admin/PageHeader";
import Panel from "@/Components/Admin/Panel";
import { accentButton, badge, iconAction, iconDangerAction, table, tableWrap, tbody, td, tdStrong, th, thead, tr } from "@/Components/Admin/adminStyles";
import { Link } from "@inertiajs/react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";

export default function AllSpotsPage({ spots }) {
    return (
        <AdminLayout title="Pontos Turísticos">
            <PageHeader
                title="Pontos Turísticos"
                actions={(
                    <Link href={route('SpotCreatePage')} className={accentButton}>
                        <Plus size={20} aria-hidden="true" />
                        Novo Ponto Turístico
                    </Link>
                )}
            />

            <Panel title="Lista de Pontos Turísticos" count={spots.length} countLabel="Cadastrados">
                {spots.length > 0 ? (
                    <div className={tableWrap}>
                        <table className={table}>
                            <thead className={thead}>
                                <tr>
                                    <th className={th}>Nome do Ponto</th>
                                    <th className={th}>Cidade</th>
                                    <th className={th}>Tipo</th>
                                    <th className={th}>Visibilidade</th>
                                    <th className={th}>Ações</th>
                                </tr>
                            </thead>
                            <tbody className={tbody}>
                                {spots.map((spot) => (
                                    <tr key={spot.public_id} className={tr}>
                                        <td className={tdStrong}>{spot.name}</td>
                                        <td className={td}>{spot.city?.name || 'N/A'}</td>
                                        <td className={td}>
                                            <span className={badge.brand}>{spot.type}</span>
                                        </td>
                                        <td className={td}>
                                            {spot.show ? (
                                                <span className={badge.success}>Público</span>
                                            ) : (
                                                <span className={badge.neutral}>Oculto</span>
                                            )}
                                        </td>
                                        <td className={td}>
                                            <div className="flex items-center gap-1">
                                                <Link href={route('SpotEditPage', spot.public_id)} className={iconAction} title="Editar" aria-label={`Editar ${spot.name}`}>
                                                    <Pencil size={18} aria-hidden="true" />
                                                </Link>
                                                <Link
                                                    href={route('deleteSpot', spot.public_id)}
                                                    method="delete"
                                                    as="button"
                                                    className={iconDangerAction}
                                                    title="Excluir"
                                                    aria-label={`Excluir ${spot.name}`}
                                                    onClick={(e) => {
                                                        if (!confirm('Tem certeza que deseja excluir este ponto turístico?')) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <Trash2 size={18} aria-hidden="true" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState icon={MapPin} message="Nenhum ponto turístico cadastrado." />
                )}
            </Panel>
        </AdminLayout>
    );
}
