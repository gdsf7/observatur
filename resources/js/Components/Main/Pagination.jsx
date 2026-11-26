import { Link } from "@inertiajs/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Previous/next navigation for a Laravel paginator sent through Inertia.
 * Props: prevUrl / nextUrl (string | null), currentPage, lastPage (numbers).
 */
export default function Pagination({ prevUrl, nextUrl, currentPage, lastPage }) {
    if (!lastPage || lastPage <= 1) {
        return null;
    }

    const enabled = "inline-flex items-center gap-1 px-4 py-2 min-h-[44px] rounded-xl border font-semibold transition bg-surface text-primary border-primary-200 hover:bg-primary-50 hover:border-primary dark:bg-surface-dark-muted dark:text-primary-200 dark:border-primary-900 dark:hover:bg-surface-dark-raised focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";
    const disabled = "inline-flex items-center gap-1 px-4 py-2 min-h-[44px] rounded-xl border font-semibold border-primary-100 text-ink-muted opacity-60 dark:border-primary-900 dark:text-ink-dark-muted cursor-not-allowed";

    return (
        <nav aria-label="Paginação" className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10">
            {prevUrl ? (
                <Link href={prevUrl} className={enabled}>
                    <ChevronLeft size={18} aria-hidden="true" /> Anterior
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    <ChevronLeft size={18} aria-hidden="true" /> Anterior
                </span>
            )}

            <span className="text-sm text-ink-muted dark:text-ink-dark-muted">
                Página {currentPage} de {lastPage}
            </span>

            {nextUrl ? (
                <Link href={nextUrl} className={enabled}>
                    Próxima <ChevronRight size={18} aria-hidden="true" />
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    Próxima <ChevronRight size={18} aria-hidden="true" />
                </span>
            )}
        </nav>
    );
}
