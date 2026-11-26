import { Loader2 } from "lucide-react";
import { accentButton, outlineButton, primaryButton } from "./adminStyles";

const variants = {
    primary: primaryButton,
    accent: accentButton,
    outline: outlineButton,
};

/**
 * Submit button of an admin form: disabled while sending, with a spinning Loader2 and the
 * "sending" label.
 *
 * Props: processing (bool, from useForm); children (the idle label); processingLabel (string);
 * variant ('primary' | 'accent' | 'outline', default 'primary'); className (extra classes, e.g. w-full).
 */
export default function SubmitButton({ processing, children, processingLabel, variant = 'primary', className = '' }) {
    return (
        <button
            type="submit"
            disabled={processing}
            className={`${variants[variant]} ${className}`}
        >
            {processing && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
            {processing ? processingLabel : children}
        </button>
    );
}
