import { badge, card } from "./adminStyles";

/**
 * Card that holds a list of the admin panel, with an optional header ("Lista de …") and count.
 *
 * Props: title (string, optional); count (number, optional); countLabel (string, shown after the
 * count, e.g. "Cadastrados"); children (the table or the empty state).
 */
export default function Panel({ title, count, countLabel, children }) {
    return (
        <div className={`${card} overflow-hidden`}>
            {title && (
                <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-primary-100 dark:border-primary-900">
                    <h2 className="font-display text-lg font-bold text-primary dark:text-ink-dark">{title}</h2>
                    {count !== undefined && (
                        <span className={badge.brand}>
                            {count} {countLabel}
                        </span>
                    )}
                </div>
            )}
            {children}
        </div>
    );
}
