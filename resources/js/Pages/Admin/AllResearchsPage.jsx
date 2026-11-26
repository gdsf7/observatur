import AdminLayout from "@/Components/Admin/AdminLayout";
import EmptyState from "@/Components/Admin/EmptyState";
import PageHeader from "@/Components/Admin/PageHeader";
import Panel from "@/Components/Admin/Panel";
import { accentButton, badge, dangerAction, successAction, table, tableWrap, tbody, td, tdStrong, textAction, th, thead, tr } from "@/Components/Admin/adminStyles";
import { Link, useForm, usePage } from "@inertiajs/react";
import { useState } from "react";
import { UserCheck, UserX, FileText, PlusCircle, Award, Users } from "lucide-react";

const tabBase =
    "px-5 py-3 font-semibold text-sm transition-all border-b-2 -mb-px rounded-t-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const tabActive = "border-accent text-primary dark:text-primary-300";
const tabIdle =
    "border-transparent text-ink-muted hover:text-primary dark:text-ink-dark-muted dark:hover:text-primary-300";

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
            <PageHeader title="Pesquisas & Pesquisadores" />

            {/* Abas */}
            <div className="flex flex-wrap border-b border-primary-100 dark:border-primary-900 mb-6">
                <button
                    type="button"
                    onClick={() => setActiveTab('pesquisas')}
                    className={`${tabBase} ${activeTab === 'pesquisas' ? tabActive : tabIdle}`}
                >
                    Pesquisas e Publicações
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('researchers')}
                    className={`${tabBase} ${activeTab === 'researchers' ? tabActive : tabIdle}`}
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
                            className={accentButton}
                        >
                            <PlusCircle size={18} aria-hidden="true" />
                            Publicar Nova Pesquisa
                        </Link>
                    </div>

                    <Panel>
                        {publications && publications.length > 0 ? (
                            <div className={tableWrap}>
                                <table className={table}>
                                    <thead className={thead}>
                                        <tr>
                                            <th scope="col" className={th}>Título</th>
                                            <th scope="col" className={th}>Descrição</th>
                                            <th scope="col" className={th}>Arquivo</th>
                                            <th scope="col" className={th}>Data</th>
                                            <th scope="col" className={`${th} text-right`}>Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className={tbody}>
                                        {publications.map((pub) => (
                                            <tr key={pub.public_id} className={tr}>
                                                <td className={tdStrong}>{pub.title}</td>
                                                <td className={td}>
                                                    <div className="line-clamp-2" title={pub.description}>{pub.description}</div>
                                                </td>
                                                <td className={`${td} whitespace-nowrap`}>
                                                    {pub.file_path ? (
                                                        <a href={`/storage/${pub.file_path}`} target="_blank" rel="noreferrer" className={`${textAction} inline-flex items-center gap-1`}>
                                                            <FileText size={16} aria-hidden="true" />
                                                            Ver PDF
                                                        </a>
                                                    ) : (
                                                        <span>Sem arquivo</span>
                                                    )}
                                                </td>
                                                <td className={`${td} whitespace-nowrap`}>
                                                    {new Date(pub.created_at || new Date()).toLocaleDateString('pt-BR')}
                                                </td>
                                                <td className={`${td} whitespace-nowrap text-right`}>
                                                    <div className="flex justify-end items-center gap-4">
                                                        <Link href={route('ResearchEditPage', { public_id: pub.public_id })} className={textAction}>Editar</Link>
                                                        <Link
                                                            href={route('deleteResearch', { public_id: pub.public_id })}
                                                            method="delete"
                                                            as="button"
                                                            className={dangerAction}
                                                            onClick={(e) => {
                                                                if (!confirm('Tem certeza que deseja excluir esta pesquisa?')) {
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
                            <EmptyState icon={FileText} message="Nenhuma pesquisa cadastrada no momento." />
                        )}
                    </Panel>
                </div>
            )}

            {/* Conteúdo Aba Pesquisadores */}
            {activeTab === 'researchers' && (
                <div>
                    {isAdmin && (
                    <div className="flex justify-end mb-4">
                        <Link
                            href={route('CreateResearcherPage')}
                            className={accentButton}
                        >
                            <PlusCircle size={18} aria-hidden="true" />
                            Cadastrar Pesquisador
                        </Link>
                    </div>
                    )}

                    <Panel>
                        {researchers && researchers.length > 0 ? (
                            <div className={tableWrap}>
                                <table className={table}>
                                    <thead className={thead}>
                                        <tr>
                                            <th scope="col" className={th}>Nome</th>
                                            <th scope="col" className={th}>Email</th>
                                            <th scope="col" className={th}>Perfil / Status</th>
                                            <th scope="col" className={`${th} text-right`}>Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className={tbody}>
                                        {researchers.map((res) => (
                                            <tr key={res.public_id} className={tr}>
                                                <td className={`${td} whitespace-nowrap`}>
                                                    <div className="flex items-center gap-3">
                                                        {res.profile_photo_url ? (
                                                            <img
                                                                src={res.profile_photo_url}
                                                                alt=""
                                                                className="w-10 h-10 rounded-full object-cover border border-primary-100 dark:border-primary-900"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-800 dark:bg-primary-900 dark:text-primary-200 flex items-center justify-center" aria-hidden="true">
                                                                <span className="text-xs font-bold">{(res.first_name[0] || "") + (res.last_name[0] || "")}</span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="text-sm font-medium text-ink dark:text-ink-dark">{res.first_name} {res.last_name}</div>
                                                            {res.institution && (
                                                                <div className="text-xs font-semibold">{res.institution}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className={`${td} whitespace-nowrap`}>
                                                    <div className="text-sm">{res.email}</div>
                                                    {res.lattes_link && (
                                                        <a
                                                            href={res.lattes_link.startsWith('http') ? res.lattes_link : `http://${res.lattes_link}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className={`${textAction} text-xs block mt-0.5`}
                                                        >
                                                            Currículo Lattes &rarr;
                                                        </a>
                                                    )}
                                                </td>
                                                <td className={td}>
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex flex-wrap gap-2">
                                                            {res.role === 'pending_researcher' ? (
                                                                <span className={badge.accent}>Aprovação Pendente</span>
                                                            ) : (
                                                                <span className={badge.success}>
                                                                    <Award size={12} aria-hidden="true" />
                                                                    Pesquisador
                                                                </span>
                                                            )}
                                                            {res.role === 'researcher' && (
                                                                <span className={res.show_on_homepage ? badge.brand : badge.neutral}>
                                                                    {res.show_on_homepage ? 'Na Home' : 'Oculto na Home'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {res.bio && (
                                                            <div className="text-xs line-clamp-2 max-w-xs" title={res.bio}>
                                                                {res.bio}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className={`${td} whitespace-nowrap text-right text-sm`}>
                                                    {res.role === 'pending_researcher' ? (
                                                        <div className="flex justify-end gap-4">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleApprove(res.public_id)}
                                                                className={`${successAction} inline-flex items-center gap-1`}
                                                            >
                                                                <UserCheck size={16} aria-hidden="true" />
                                                                Aprovar
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleReject(res.public_id)}
                                                                className={`${dangerAction} inline-flex items-center gap-1`}
                                                            >
                                                                <UserX size={16} aria-hidden="true" />
                                                                Rejeitar
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="font-medium">Pesquisador Homologado</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState icon={Users} message="Nenhum pesquisador pendente ou homologado encontrado." />
                        )}
                    </Panel>
                </div>
            )}
        </AdminLayout>
    );
}
