import Sidebar from "./Sidebar";
import useTheme from "@/Components/useTheme";
import { Head, usePage } from "@inertiajs/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * Frame of every admin panel screen: the side menu, the saved theme applied, and the server's
 * flash message (flash.message / flash.success / flash.error) on top of the content.
 */
export default function AdminLayout({ children, title }) {
    const { flash } = usePage().props;
    const { theme, toggleTheme } = useTheme();
    const success = flash?.message || flash?.success;

    return (
        <div className="flex h-screen bg-surface-muted dark:bg-surface-dark text-ink dark:text-ink-dark">
            <Head title={`Admin | ${title}`} />
            <Sidebar theme={theme} toggleTheme={toggleTheme} />
            <main className="flex-1 min-w-0 overflow-y-auto p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    {success && (
                        <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium bg-green-50 text-green-800 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900">
                            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                            <span>{success}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900">
                            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                            <span>{flash.error}</span>
                        </div>
                    )}
                    {children}
                </div>
            </main>
        </div>
    );
}
