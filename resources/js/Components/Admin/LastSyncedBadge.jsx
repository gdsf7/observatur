import { Clock } from "lucide-react";

export default function LastSyncedBadge({ lastSyncedAt }) {
    const label = lastSyncedAt
        ? new Date(lastSyncedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
        : 'Nunca sincronizado';

    return (
        <div className="inline-flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Clock className="w-4 h-4" />
            <span>Última atualização: <span className="font-medium text-gray-700">{label}</span></span>
        </div>
    );
}
