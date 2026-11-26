import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link } from "@inertiajs/react";
import { MapPin, UserPlus, Users } from "lucide-react";

/**
 * City managers. `managers`: [{ public_id, first_name, last_name, email, city: { public_id, name } | null }].
 */
export default function AllManagersPage({ managers = [] }) {
    return (
        <AdminLayout title="Gestores">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="text-[#cf5c2a]" />
                        Gestores municipais
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Cada gestor cuida do painel só do município dele.
                    </p>
                </div>
                <Link
                    href={route("ManagerCreatePage")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg transition font-medium"
                >
                    <UserPlus size={18} />
                    Novo gestor
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {managers.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nome</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">E-mail</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Município</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {managers.map((manager) => (
                                    <tr key={manager.public_id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-800">
                                            {manager.first_name} {manager.last_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{manager.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {manager.city ? (
                                                <span className="inline-flex items-center gap-1 text-gray-700">
                                                    <MapPin size={14} className="text-[#cf5c2a]" />
                                                    {manager.city.name}
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold">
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
                    <div className="p-10 text-center text-gray-500">
                        <p className="mb-4">Nenhum gestor cadastrado ainda.</p>
                        <Link
                            href={route("ManagerCreatePage")}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg transition font-medium"
                        >
                            <UserPlus size={18} />
                            Novo gestor
                        </Link>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
