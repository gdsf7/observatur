import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link, useForm } from "@inertiajs/react";
import { useState } from "react";
import { UserCheck, UserX, FileText, PlusCircle, Award } from "lucide-react";

export default function AllResearchsPage({ publications, researchers, defaultTab }) {
    const [activeTab, setActiveTab] = useState(defaultTab || 'pesquisas');
    const { post: approvePost } = useForm();
    const { post: rejectPost } = useForm();

    const handleApprove = (hashid) => {
        if (confirm("Deseja realmente aprovar este pesquisador?")) {
            approvePost(route('approveResearcher', { id: hashid }));
        }
    };

    const handleReject = (hashid) => {
        if (confirm("Deseja realmente rejeitar esta solicitação?")) {
            rejectPost(route('rejectResearcher', { id: hashid }));
        }
    };

    return (
        <AdminLayout title="Área de Pesquisas">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Pesquisas & Pesquisadores</h1>
            </div>

            {/* Abas */}
            <div className="flex border-b border-gray-250 mb-6">
                <button
                    onClick={() => setActiveTab('pesquisas')}
                    className={`px-5 py-3 font-semibold text-sm transition-all border-b-2 -mb-px ${
                        activeTab === 'pesquisas'
                            ? 'border-[#cf5c2a] text-[#cf5c2a]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Pesquisas e Publicações
                </button>
                <button
                    onClick={() => setActiveTab('researchers')}
                    className={`px-5 py-3 font-semibold text-sm transition-all border-b-2 -mb-px ${
                        activeTab === 'researchers'
                            ? 'border-[#cf5c2a] text-[#cf5c2a]'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Moderação de Pesquisadores
                </button>
            </div>

            {/* Conteúdo Aba Pesquisas */}
            {activeTab === 'pesquisas' && (
                <div>
                    <div className="flex justify-end mb-4">
                        <Link 
                            href={route('ResearchPublishPage')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                        >
                            <PlusCircle size={18} />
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
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {publications.map((pub) => (
                                            <tr key={pub.hashid}>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{pub.title}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-500 line-clamp-2">{pub.description}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {pub.file_path ? (
                                                        <a href={`/storage/${pub.file_path}`} target="_blank" rel="noreferrer" className="text-[#cf5c2a] hover:text-[#b34d20] text-sm font-medium inline-flex items-center gap-1">
                                                            <FileText size={16} />
                                                            Ver PDF
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">Sem arquivo</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">
                                                        {new Date(pub.created_at || new Date()).toLocaleDateString('pt-BR')}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <Link href={route('ResearchEditPage', { hashid: pub.hashid })} className="text-[#cf5c2a] hover:text-[#b34d20] mr-4">Editar</Link>
                                                    <Link 
                                                        href={route('deleteResearch', { hashid: pub.hashid })} 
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
                </div>
            )}

            {/* Conteúdo Aba Pesquisadores */}
            {activeTab === 'researchers' && (
                <div>
                    <div className="flex justify-end mb-4">
                        <Link 
                            href={route('CreateResearcherPage')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                        >
                            <PlusCircle size={18} />
                            Cadastrar Pesquisador
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        {researchers && researchers.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Perfil / Status</th>
                                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {researchers.map((res) => (
                                            <tr key={res.hashid}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{res.first_name} {res.last_name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{res.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {res.role === 'pending_researcher' ? (
                                                        <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wider">
                                                            Aprovação Pendente
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1">
                                                            <Award size={14} />
                                                            Pesquisador
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {res.role === 'pending_researcher' ? (
                                                        <div className="flex justify-end gap-3">
                                                            <button
                                                                onClick={() => handleApprove(res.hashid)}
                                                                className="text-green-600 hover:text-green-800 font-bold inline-flex items-center gap-1"
                                                            >
                                                                <UserCheck size={16} />
                                                                Aprovar
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(res.hashid)}
                                                                className="text-red-600 hover:text-red-800 font-bold inline-flex items-center gap-1"
                                                            >
                                                                <UserX size={16} />
                                                                Rejeitar
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 font-medium">Pesquisador Homologado</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-6 text-center text-gray-500 py-10">
                                <p>Nenhum pesquisador pendente ou homologado encontrado.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
