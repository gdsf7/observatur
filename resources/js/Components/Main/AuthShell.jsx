import TopBar from "@/Components/Main/TopBar";
import fundo from "../../../../public/images/fundo.png";

/** Class of the text links of the login and register cards (shared so both stay the same). */
export const authLinkClass =
    "font-semibold text-primary hover:text-accent-700 dark:text-primary-300 dark:hover:text-accent-300 rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

/**
 * Frame of the login and register pages: the top menu, the photo with the brand overlay, and a
 * solid card with a stripe in the logo's three colors.
 *
 * Props: title (string), subtitle (string), children (the form), footer (node, under the form).
 */
export default function AuthShell({ title, subtitle, children, footer }) {
    return (
        <div className="min-h-screen font-sans text-ink dark:text-ink-dark bg-primary-950">
            <TopBar />

            <section className="relative w-full min-h-screen flex items-center justify-center px-6 pt-28 pb-16">
                <img src={fundo} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-primary-950/60"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/40 to-transparent"></div>

                <div className="relative z-10 w-full max-w-md">
                    <div className="overflow-hidden bg-surface dark:bg-surface-dark-raised rounded-3xl shadow-xl border border-primary-100 dark:border-primary-900">
                        <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-primary via-secondary to-accent"></div>
                        <div className="p-8 sm:p-10">
                            <div className="text-center mb-8">
                                <h1 className="font-display text-3xl font-bold text-primary dark:text-primary-300 mb-2">
                                    {title}
                                </h1>
                                <p className="text-ink-muted dark:text-ink-dark-muted">{subtitle}</p>
                            </div>

                            {children}

                            {footer && (
                                <div className="mt-8 text-center text-sm text-ink-muted dark:text-ink-dark-muted">
                                    {footer}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
