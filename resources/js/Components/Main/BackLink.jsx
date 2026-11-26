import { Link } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";

/**
 * "Voltar" link of the inner public pages, always to a fixed origin page.
 *
 * Props: href (string), children (the label), onDark (bool, default false — true when it sits on
 * the primary-950 banner).
 */
export default function BackLink({ href, children, onDark = false }) {
    const tone = onDark
        ? "text-primary-200 hover:text-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950"
        : "text-ink-muted hover:text-primary dark:text-ink-dark-muted dark:hover:text-primary-300";

    return (
        <Link
            href={href}
            className={`inline-flex items-center gap-2 min-h-[44px] mb-6 font-medium rounded-lg transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tone}`}
        >
            <ArrowLeft size={20} aria-hidden="true" />
            {children}
        </Link>
    );
}
