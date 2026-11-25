import TopBar from "@/Components/Main/TopBar";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Construction } from "lucide-react";

export default function IndicatorsPage() {
    return (
        <div className="min-h-screen bg-[#F6F5F0] dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
            <Head title="Indicadores" />
            <TopBar />

            <div className="max-w-3xl mx-auto px-6 pt-32 pb-16">
                <Link
                    href={route('LandingPage')}
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-[#cf5c2a] dark:text-gray-400 dark:hover:text-orange-400 transition mb-8 font-medium"
                >
                    <ArrowLeft size={20} />
                    Voltar para a página inicial
                </Link>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-10 text-center">
                    <Construction size={48} className="mx-auto mb-6 text-[#cf5c2a] dark:text-orange-400" />
                    <h1 className="text-3xl font-extrabold text-[#9c4b2a] dark:text-orange-400 mb-4">
                        Indicadores em construção
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300 text-lg">
                        Os indicadores da região da Quarta Colônia estão sendo preparados e
                        logo estarão disponíveis nesta página.
                    </p>
                </div>
            </div>
        </div>
    );
}
