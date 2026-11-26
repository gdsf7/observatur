import { cloneElement } from "react";
import { hint as hintClass, label as labelClass } from "./adminStyles";

/**
 * A labelled field of an admin form: the label tied to the control, the error under it.
 *
 * Props: id (string — given to the control); label (string); error (string, optional); hint
 * (string, optional — help text between the label and the control); inline (bool — a checkbox, with
 * its label on the right); children (one control: input, select or textarea). The control receives
 * id, aria-invalid and aria-describedby.
 */
export default function Field({ id, label, error, hint, inline = false, children }) {
    const errorId = `${id}-error`;
    const control = cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
    });

    return (
        <div>
            {inline ? (
                <div className="flex items-center gap-3">
                    {control}
                    <label htmlFor={id} className="text-sm font-semibold text-ink dark:text-ink-dark">{label}</label>
                </div>
            ) : (
                <>
                    <label htmlFor={id} className={labelClass}>{label}</label>
                    {hint && <p className={hintClass}>{hint}</p>}
                    {control}
                </>
            )}
            {error && (
                <p id={errorId} className="mt-1.5 text-sm text-red-600 dark:text-red-300">{error}</p>
            )}
        </div>
    );
}
