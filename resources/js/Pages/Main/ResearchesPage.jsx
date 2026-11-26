import Pagination from "@/Components/Main/Pagination";
import TopBar from "@/Components/Main/TopBar";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Calendar, ExternalLink, FileText, MapPin } from "lucide-react";

/**
 * publications: Laravel paginator — data[] of
 * { public_id, title, type|null, city|null, created_at (ISO)|null, has_file }
 * plus current_page, last_page, prev_page_url, next_page_url, total.
 */
function formatDate(value) {
    if (!value) {
        return "Data não informada";
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "Data não informada";
    }

    return date.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

export default function ResearchesPage({ publications }) {
    const items = publications?.data ?? [];

    return (
        <div className="min-h-screen bg-[#F6F5F0] dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
            <Head title="Publicações" />
            <TopBar />

            <div className="max-w-5xl mx-auto px-6 pt-32 pb-16">
                <Link
                    href={route("LandingPage")}
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-[#cf5c2a] dark:text-gray-300 dark:hover:text-orange-400 transition mb-8 font-medium rounded focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] dark:focus:ring-orange-400"
                >
                    <ArrowLeft size={20} />
                    Voltar para a página inicial
                </Link>

                <header className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-[#9c4b2a] dark:text-orange-400 mb-3">
                        Publicações e Pesquisas
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300 text-lg">
                        Relatórios, boletins e estudos sobre o turismo na região da Quarta Colônia.
                    </p>
                </header>

                {items.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-10 text-center">
                        <FileText size={48} className="mx-auto mb-6 text-[#cf5c2a] dark:text-orange-400" />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                            Nenhuma publicação por enquanto
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-8">
                            As publicações do observatório aparecerão aqui assim que forem cadastradas.
                        </p>
                        <Link
                            href={route("LandingPage")}
                            className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded font-medium transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#cf5c2a] focus:ring-offset-white dark:focus:ring-orange-400 dark:focus:ring-offset-gray-800"
                        >
                            Ir para a página inicial
                        </Link>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {items.map((publication) => (
                            <li
                                key={publication.public_id}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col md:flex-row md:items-center gap-4 hover:border-orange-200 dark:hover:border-gray-600 transition"
                            >
                                <div className="p-2 bg-orange-100 dark:bg-orange-950 rounded text-[#cf5c2a] dark:text-orange-400 self-start">
                                    <FileText className="w-5 h-5" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h2
                                        className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2"
                                        title={publication.title}
                                    >
                                        {publication.title}
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                        {publication.type && (
                                            <span className="px-2 py-0.5 rounded bg-orange-50 text-[#9c4b2a] dark:bg-gray-700 dark:text-orange-300 font-medium">
                                                {publication.type}
                                            </span>
                                        )}
                                        <span className="inline-flex items-center gap-1.5">
                                            <MapPin className="w-4 h-4" aria-hidden="true" />
                                            {publication.city ?? "Cidade não informada"}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Calendar className="w-4 h-4" aria-hidden="true" />
                                            {formatDate(publication.created_at)}
                                        </span>
                                    </div>
                                </div>

                                {publication.has_file ? (
                                    <a
                                        href={route("research", { public_id: publication.public_id })}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] border border-[#cf5c2a] text-[#cf5c2a] dark:border-orange-400 dark:text-orange-400 hover:bg-[#cf5c2a] hover:text-white dark:hover:bg-orange-400 dark:hover:text-gray-900 rounded font-medium transition duration-300 shrink-0 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] dark:focus:ring-orange-400"
                                    >
                                        Ler publicação <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                    </a>
                                ) : (
                                    <span className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 rounded font-medium shrink-0">
                                        Sem arquivo
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                <Pagination
                    prevUrl={publications?.prev_page_url}
                    nextUrl={publications?.next_page_url}
                    currentPage={publications?.current_page}
                    lastPage={publications?.last_page}
                />
            </div>
        </div>
    );
}
