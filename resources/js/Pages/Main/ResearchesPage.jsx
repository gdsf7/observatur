import Pagination from "@/Components/Main/Pagination";
import PageBanner from "@/Components/Main/PageBanner";
import TopBar from "@/Components/Main/TopBar";
import { Head, Link } from "@inertiajs/react";
import { Calendar, ExternalLink, FileText, MapPin } from "lucide-react";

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
        <div className="min-h-screen bg-surface-muted dark:bg-surface-dark text-ink dark:text-ink-dark font-sans transition-colors duration-300">
            <Head title="Publicações" />
            <TopBar />

            <PageBanner
                title="Publicações e Pesquisas"
                subtitle="Relatórios, boletins e estudos sobre o turismo na região da Quarta Colônia."
                back={{ href: route("LandingPage"), label: "Voltar para a página inicial" }}
                wide={false}
            />

            <div className="max-w-5xl mx-auto px-6 py-12">
                {items.length === 0 ? (
                    <div className="bg-surface dark:bg-surface-dark-raised rounded-2xl shadow-sm border border-primary-100 dark:border-primary-900 p-10 text-center">
                        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-accent-50 dark:bg-primary-900 flex items-center justify-center">
                            <FileText size={32} className="text-accent-700 dark:text-accent" aria-hidden="true" />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-primary dark:text-ink-dark mb-3">
                            Nenhuma publicação por enquanto
                        </h2>
                        <p className="text-ink-muted dark:text-ink-dark-muted mb-8">
                            As publicações do observatório aparecerão aqui assim que forem cadastradas.
                        </p>
                        <Link
                            href={route("LandingPage")}
                            className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl font-semibold bg-primary hover:bg-primary-900 text-white dark:bg-primary-700 dark:hover:bg-primary transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-dark-raised"
                        >
                            Ir para a página inicial
                        </Link>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {items.map((publication) => (
                            <li
                                key={publication.public_id}
                                className="bg-surface dark:bg-surface-dark-raised rounded-2xl shadow-sm border border-primary-100 dark:border-primary-900 p-6 flex flex-col md:flex-row md:items-center gap-4"
                            >
                                <div className="w-11 h-11 rounded-xl bg-accent-50 dark:bg-primary-900 text-accent-700 dark:text-accent flex items-center justify-center self-start flex-shrink-0">
                                    <FileText className="w-5 h-5" aria-hidden="true" />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h2
                                        className="font-display text-lg font-bold text-primary dark:text-ink-dark line-clamp-2"
                                        title={publication.title}
                                    >
                                        {publication.title}
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                                        {publication.type && (
                                            <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-800 dark:bg-primary-900 dark:text-primary-200 font-semibold">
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
                                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-semibold shrink-0 bg-surface text-primary border border-primary-200 hover:bg-primary-50 hover:border-primary dark:bg-surface-dark-muted dark:text-primary-200 dark:border-primary-900 dark:hover:bg-surface-dark transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                    >
                                        Ler publicação <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                    </a>
                                ) : (
                                    <span className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl border border-primary-100 dark:border-primary-900 text-ink-muted dark:text-ink-dark-muted font-medium shrink-0">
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
