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

    const base = "inline-flex items-center gap-1 px-4 py-2 min-h-[44px] rounded-lg border font-medium transition";
    const enabled = `${base} border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:border-[#cf5c2a] hover:text-[#cf5c2a] dark:hover:border-orange-400 dark:hover:text-orange-400 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]`;
    const disabled = `${base} border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed`;

    return (
        <nav aria-label="Paginação" className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10">
            {prevUrl ? (
                <Link href={prevUrl} className={enabled}>
                    <ChevronLeft size={18} /> Anterior
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    <ChevronLeft size={18} /> Anterior
                </span>
            )}

            <span className="text-sm text-gray-600 dark:text-gray-300">
                Página {currentPage} de {lastPage}
            </span>

            {nextUrl ? (
                <Link href={nextUrl} className={enabled}>
                    Próxima <ChevronRight size={18} />
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    Próxima <ChevronRight size={18} />
                </span>
            )}
        </nav>
    );
}
