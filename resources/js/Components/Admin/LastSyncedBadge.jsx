import { Clock } from "lucide-react";

export default function LastSyncedBadge({ lastSyncedAt }) {
    const label = lastSyncedAt
        ? new Date(lastSyncedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
        : 'Nunca sincronizado';

    return (
        <div className="inline-flex items-center gap-2 text-sm px-3 py-1.5 mb-6 -mt-4 rounded-full bg-surface dark:bg-surface-dark-raised border border-primary-100 dark:border-primary-900 text-ink-muted dark:text-ink-dark-muted">
            <Clock className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Última atualização: <span className="font-semibold text-ink dark:text-ink-dark">{label}</span></span>
        </div>
    );
}
