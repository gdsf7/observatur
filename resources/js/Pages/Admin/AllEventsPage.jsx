import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link } from "@inertiajs/react";
import { Pencil, Plus, Trash2 } from "lucide-react";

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
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Eventos</h1>
                <Link
                    href={route('EventCreatePage')}
                    className="flex items-center gap-2 bg-[#cf5c2a] hover:bg-[#b34d20] text-white px-4 py-2 rounded-lg font-medium transition duration-300"
                >
                    <Plus size={20} />
                    Novo Evento
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-lg font-semibold text-gray-800">Lista de Eventos</h2>
                    <span className="bg-[#cf5c2a]/10 text-[#cf5c2a] py-1 px-3 rounded-full text-sm font-semibold">
                        {events.length} Cadastrados
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Nome do Evento</th>
                                <th className="px-6 py-4">Cidade</th>
                                <th className="px-6 py-4">Início</th>
                                <th className="px-6 py-4">Fim</th>
                                <th className="px-6 py-4">Local</th>
                                <th className="px-6 py-4">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {events.length > 0 ? (
                                events.map((event) => (
                                    <tr key={event.public_id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-6 py-4 font-medium text-gray-800">{event.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{event.city?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 text-gray-600">{formatDate(event.start_date)}</td>
                                        <td className="px-6 py-4 text-gray-600">{formatDate(event.end_date)}</td>
                                        <td className="px-6 py-4 text-gray-600">{event.local}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Link href={route('EventEditPage', event.public_id)} className="text-gray-400 hover:text-blue-600 transition" title="Editar">
                                                    <Pencil size={20} />
                                                </Link>
                                                <Link
                                                    href={route('deleteEvent', event.public_id)}
                                                    method="delete"
                                                    as="button"
                                                    className="text-gray-400 hover:text-red-600 transition"
                                                    title="Excluir"
                                                    onClick={(e) => {
                                                        if (!confirm('Tem certeza que deseja excluir este evento?')) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <Trash2 size={20} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        Nenhum evento cadastrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
