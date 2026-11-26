/**
 * Form field of the public forms: a label tied to the input, an icon on the left and the
 * validation error right under the field.
 *
 * Props: id (string, also the label's htmlFor), label (string), icon (a Lucide component),
 * error (string, optional), and every other prop goes to the <input>.
 */
export default function IconField({ id, label, icon: Icon, error, ...inputProps }) {
    const errorId = `${id}-error`;

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-semibold text-ink dark:text-ink-dark mb-1.5">
                {label}
            </label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Icon className="h-5 w-5 text-ink-muted dark:text-ink-dark-muted" aria-hidden="true" />
                </div>
                <input
                    id={id}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-primary-200 bg-surface text-ink placeholder:text-ink-muted dark:border-primary-800 dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-ink-dark-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent transition"
                    {...inputProps}
                />
            </div>
            {error && (
                <p id={errorId} className="text-sm text-red-600 dark:text-red-300 mt-1.5">
                    {error}
                </p>
            )}
        </div>
    );
}
