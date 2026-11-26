import TopBar from "@/Components/Main/TopBar";
import BackLink from "@/Components/Main/BackLink";
import { Head } from "@inertiajs/react";
import { Construction } from "lucide-react";

export default function IndicatorsPage() {
    return (
        <div className="min-h-screen bg-surface-muted dark:bg-surface-dark text-ink dark:text-ink-dark font-sans transition-colors duration-300">
            <Head title="Indicadores" />
            <TopBar />

            <div className="max-w-3xl mx-auto px-6 pt-32 pb-16">
                <BackLink href={route('LandingPage')}>
                    Voltar para a página inicial
                </BackLink>

                <div className="relative overflow-hidden bg-surface dark:bg-surface-dark-raised rounded-3xl shadow-sm border border-primary-100 dark:border-primary-900 p-10 text-center">
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-accent"></div>
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-accent-50 dark:bg-primary-900 flex items-center justify-center">
                        <Construction size={40} className="text-accent-700 dark:text-accent" aria-hidden="true" />
                    </div>
                    <h1 className="font-display text-3xl md:text-4xl font-bold text-primary dark:text-primary-300 mb-4">
                        Indicadores em construção
                    </h1>
                    <p className="text-ink-muted dark:text-ink-dark-muted text-lg">
                        Os indicadores da região da Quarta Colônia estão sendo preparados e
                        logo estarão disponíveis nesta página.
                    </p>
                </div>
            </div>
        </div>
    );
}
