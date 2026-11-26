import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link, router } from "@inertiajs/react";

export default function AllTourismProvidersPage({ providers }) {
    return (
        <AdminLayout title="Provedores Turísticos">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Provedores Turísticos</h1>
                <Link 
                    href={route('CreateTourismProviderPage')}
                    className="px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                >
                    Novo Provedor
                </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {providers && providers.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cidade</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CNPJ</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mapa</th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {providers.map((provider) => (
                                    <tr key={provider.public_id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{provider.name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{provider.city?.name || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{provider.type}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">{provider.cnpj || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${provider.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {provider.is_active ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${provider.show ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                                                {provider.show ? 'Visível' : 'Oculto'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => router.post(route(provider.show ? 'hideTourismProvider' : 'showTourismProvider'), { public_id: provider.public_id }, { preserveScroll: true })}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                {provider.show ? 'Ocultar do mapa' : 'Mostrar no mapa'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => router.post(route(provider.is_active ? 'rejectTourismProvider' : 'approveTourismProvider'), { public_id: provider.public_id }, { preserveScroll: true })}
                                                className={provider.is_active ? 'text-yellow-700 hover:text-yellow-900' : 'text-green-700 hover:text-green-900'}
                                            >
                                                {provider.is_active ? 'Rejeitar' : 'Aprovar'}
                                            </button>
                                            <Link href={route('EditTourismProviderPage', provider.public_id)} className="text-[#cf5c2a] hover:text-[#b34d20]">Editar</Link>
                                            <Link
                                                href={route('deleteTourismProvider', provider.public_id)}
                                                method="delete"
                                                as="button"
                                                className="text-red-600 hover:text-red-900"
                                                onClick={(e) => {
                                                    if (!confirm('Tem certeza que deseja excluir este provedor?')) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            >
                                                Excluir
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-6 text-center text-gray-500 py-10">
                        <p>Nenhum provedor turístico cadastrado no momento.</p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
