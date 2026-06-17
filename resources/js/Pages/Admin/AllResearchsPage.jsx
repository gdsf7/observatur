import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link } from "@inertiajs/react";

export default function AllResearchsPage({ publications }) {
    return (
        <AdminLayout title="Pesquisas">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Pesquisas e Publicações</h1>
                <Link 
                    href={route('ResearchPublishPage')}
                    className="px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                >
                    Publicar Nova Pesquisa
                </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {publications && publications.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arquivo</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data de Publicação</th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {publications.map((pub) => (
                                    <tr key={pub.id}>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{pub.title}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-500 line-clamp-2">{pub.description}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {pub.file_path ? (
                                                <a href={`/storage/${pub.file_path}`} target="_blank" rel="noreferrer" className="text-[#cf5c2a] hover:text-[#b34d20] text-sm font-medium">
                                                    Ver Arquivo
                                                </a>
                                            ) : (
                                                <span className="text-gray-400 text-sm">Sem arquivo</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500">
                                                {new Date(pub.created_at).toLocaleDateString('pt-BR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Link href={route('ResearchEditPage', pub.id)} className="text-[#cf5c2a] hover:text-[#b34d20] mr-4">Editar</Link>
                                            <Link 
                                                href={route('deleteResearch', pub.id)} 
                                                method="delete" 
                                                as="button" 
                                                className="text-red-600 hover:text-red-900"
                                                onClick={(e) => {
                                                    if (!confirm('Tem certeza que deseja excluir esta pesquisa?')) {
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
                        <p>Nenhuma pesquisa cadastrada no momento.</p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
