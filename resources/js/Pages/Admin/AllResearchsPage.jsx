import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link, useForm, usePage } from "@inertiajs/react";
import { useState } from "react";
import { UserCheck, UserX, FileText, PlusCircle, Award } from "lucide-react";

export default function AllResearchsPage({ publications, researchers, defaultTab }) {
    const [activeTab, setActiveTab] = useState(defaultTab || 'pesquisas');
    // Registering a researcher creates an account: only the admin does it (a city manager approves requests).
    const isAdmin = usePage().props.auth?.user?.role === 'admin';
    const { post: approvePost } = useForm();
    const { post: rejectPost } = useForm();

    const handleApprove = (publicId) => {
        if (confirm("Deseja realmente aprovar este pesquisador?")) {
            approvePost(route('approveResearcher', { public_id: publicId }));
        }
    };

    const handleReject = (publicId) => {
        if (confirm("Deseja realmente rejeitar esta solicitação?")) {
            rejectPost(route('rejectResearcher', { public_id: publicId }));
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
                                            <tr key={pub.public_id}>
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
                                                    <Link href={route('ResearchEditPage', { public_id: pub.public_id })} className="text-[#cf5c2a] hover:text-[#b34d20] mr-4">Editar</Link>
                                                    <Link 
                                                        href={route('deleteResearch', { public_id: pub.public_id })} 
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
                    {isAdmin && (
                    <div className="flex justify-end mb-4">
                        <Link 
                            href={route('CreateResearcherPage')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                        >
                            <PlusCircle size={18} />
                            Cadastrar Pesquisador
                        </Link>
                    </div>
                    )}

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
                                            <tr key={res.public_id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        {res.profile_photo_url ? (
                                                            <img 
                                                                src={res.profile_photo_url} 
                                                                alt="" 
                                                                className="w-10 h-10 rounded-full object-cover border border-gray-250" 
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-orange-100 text-[#cf5c2a] flex items-center justify-center border border-orange-200">
                                                                <span className="text-xs font-bold">{(res.first_name[0] || "") + (res.last_name[0] || "")}</span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{res.first_name} {res.last_name}</div>
                                                            {res.institution && (
                                                                <div className="text-xs text-gray-500 font-semibold">{res.institution}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{res.email}</div>
                                                    {res.lattes_link && (
                                                        <a 
                                                            href={res.lattes_link.startsWith('http') ? res.lattes_link : `http://${res.lattes_link}`} 
                                                            target="_blank" 
                                                            rel="noreferrer" 
                                                            className="text-xs text-green-700 hover:text-green-950 hover:underline block mt-0.5 font-semibold"
                                                        >
                                                            Currículo Lattes &rarr;
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-1.5">
                                                        <div>
                                                            {res.role === 'pending_researcher' ? (
                                                                <span className="px-2.5 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wider inline-block">
                                                                    Aprovação Pendente
                                                                </span>
                                                            ) : (
                                                                <span className="px-2.5 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1">
                                                                    <Award size={12} />
                                                                    Pesquisador
                                                                </span>
                                                            )}
                                                            {res.role === 'researcher' && (
                                                                <span className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider inline-block ${
                                                                    res.show_on_homepage ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-500'
                                                                }`}>
                                                                    {res.show_on_homepage ? 'Na Home' : 'Oculto na Home'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {res.bio && (
                                                            <div className="text-xs text-gray-500 line-clamp-2 max-w-xs" title={res.bio}>
                                                                {res.bio}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {res.role === 'pending_researcher' ? (
                                                        <div className="flex justify-end gap-3">
                                                            <button
                                                                onClick={() => handleApprove(res.public_id)}
                                                                className="text-green-600 hover:text-green-800 font-bold inline-flex items-center gap-1"
                                                            >
                                                                <UserCheck size={16} />
                                                                Aprovar
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(res.public_id)}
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
