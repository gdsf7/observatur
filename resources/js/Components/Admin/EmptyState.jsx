/**
 * Empty state of an admin list: an icon, the message, and the screen's action when it has one.
 *
 * Props: icon (Lucide component); message (string); action (node, optional).
 */
export default function EmptyState({ icon: Icon, message, action }) {
    return (
        <div className="px-6 py-12 flex flex-col items-center text-center gap-4">
            {Icon && (
                <span className="w-14 h-14 rounded-full bg-primary-50 dark:bg-primary-900 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-accent" aria-hidden="true" />
                </span>
            )}
            <p className="text-ink-muted dark:text-ink-dark-muted">{message}</p>
            {action}
        </div>
    );
}
