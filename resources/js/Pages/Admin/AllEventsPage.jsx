import AdminLayout from "@/Components/Admin/AdminLayout";
import EmptyState from "@/Components/Admin/EmptyState";
import PageHeader from "@/Components/Admin/PageHeader";
import Panel from "@/Components/Admin/Panel";
import { accentButton, iconAction, iconDangerAction, table, tableWrap, tbody, td, tdStrong, th, thead, tr } from "@/Components/Admin/adminStyles";
import { Link } from "@inertiajs/react";
import { CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";

/**
 * A `AAAA-MM-DD` date as `dd/mm/aaaa`, straight from the string: `new Date()` would read it as UTC
 * midnight and show the day before in Brazil.
 */
function formatDate(value) {
    if (typeof value !== 'string') {
        return '—';
    }
    const [year, month, day] = value.split('-');
    return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function AllEventsPage({ events }) {
    return (
        <AdminLayout title="Eventos">
            <PageHeader
                title="Eventos"
                actions={(
                    <Link href={route('EventCreatePage')} className={accentButton}>
                        <Plus size={20} aria-hidden="true" />
                        Novo Evento
                    </Link>
                )}
            />

            <Panel title="Lista de Eventos" count={events.length} countLabel="Cadastrados">
                {events.length > 0 ? (
                    <div className={tableWrap}>
                        <table className={table}>
                            <thead className={thead}>
                                <tr>
                                    <th className={th}>Nome do Evento</th>
                                    <th className={th}>Cidade</th>
                                    <th className={th}>Início</th>
                                    <th className={th}>Fim</th>
                                    <th className={th}>Local</th>
                                    <th className={th}>Ações</th>
                                </tr>
                            </thead>
                            <tbody className={tbody}>
                                {events.map((event) => (
                                    <tr key={event.public_id} className={tr}>
                                        <td className={tdStrong}>{event.name}</td>
                                        <td className={td}>{event.city?.name || 'N/A'}</td>
                                        <td className={`${td} whitespace-nowrap`}>{formatDate(event.start_date)}</td>
                                        <td className={`${td} whitespace-nowrap`}>{formatDate(event.end_date)}</td>
                                        <td className={td}>{event.local}</td>
                                        <td className={td}>
                                            <div className="flex items-center gap-1">
                                                <Link href={route('EventEditPage', event.public_id)} className={iconAction} title="Editar" aria-label={`Editar ${event.name}`}>
                                                    <Pencil size={18} aria-hidden="true" />
                                                </Link>
                                                <Link
                                                    href={route('deleteEvent', event.public_id)}
                                                    method="delete"
                                                    as="button"
                                                    className={iconDangerAction}
                                                    title="Excluir"
                                                    aria-label={`Excluir ${event.name}`}
                                                    onClick={(e) => {
                                                        if (!confirm('Tem certeza que deseja excluir este evento?')) {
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
                    <EmptyState icon={CalendarDays} message="Nenhum evento cadastrado." />
                )}
            </Panel>
        </AdminLayout>
    );
}
