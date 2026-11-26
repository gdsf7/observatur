import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link } from "@inertiajs/react";
import { MapPin, Plus } from "lucide-react";

export default function AllSpotsPage({ spots }) {
    return (
        <AdminLayout title="Pontos Turísticos">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Pontos Turísticos</h1>
                <Link 
                    href={route('SpotCreatePage')} 
                    className="flex items-center gap-2 bg-[#cf5c2a] hover:bg-[#b34d20] text-white px-4 py-2 rounded-lg font-medium transition duration-300"
                >
                    <Plus size={20} />
                    Novo Ponto Turístico
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-lg font-semibold text-gray-800">Lista de Pontos Turísticos</h2>
                    <span className="bg-[#cf5c2a]/10 text-[#cf5c2a] py-1 px-3 rounded-full text-sm font-semibold">
                        {spots.length} Cadastrados
                    </span>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Nome do Ponto</th>
                                <th className="px-6 py-4">Cidade</th>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">Visibilidade</th>
                                <th className="px-6 py-4">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {spots.length > 0 ? (
                                spots.map((spot) => (
                                    <tr key={spot.public_id} className="hover:bg-gray-50/50 transition">
                                        <td className="px-6 py-4 font-medium text-gray-800">{spot.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{spot.city?.name || 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {spot.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {spot.show ? (
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Público</span>
                                            ) : (
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Oculto</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Link href={route('SpotEditPage', spot.public_id)} className="text-gray-400 hover:text-blue-600 transition" title="Editar">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                </Link>
                                                <Link 
                                                    href={route('deleteSpot', spot.public_id)} 
                                                    method="delete" 
                                                    as="button" 
                                                    className="text-gray-400 hover:text-red-600 transition" 
                                                    title="Excluir"
                                                    onClick={(e) => {
                                                        if (!confirm('Tem certeza que deseja excluir este ponto turístico?')) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                        Nenhum ponto turístico cadastrado.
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
