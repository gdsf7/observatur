import TopBar from "@/Components/Main/TopBar";
import { Link } from "@inertiajs/react";
import { ArrowLeft, MapPin } from "lucide-react";

export default function CityOperatorsPage({ city }) {
    return (
        <div className="min-h-screen bg-[#F6F5F0] dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
            <TopBar />

            <div className="max-w-6xl mx-auto px-6 pt-32 pb-16">
                <Link 
                    href={route('municipio', { hashid: city.hashid })} 
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-[#cf5c2a] dark:text-gray-400 dark:hover:text-orange-400 transition mb-8 font-medium"
                >
                    <ArrowLeft size={20} />
                    Voltar para {city.name}
                </Link>

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-[#9c4b2a] dark:text-orange-400 mb-2">Operadores de Turismo</h1>
                        <p className="text-gray-500 dark:text-gray-400 text-lg flex items-center gap-2">
                            <MapPin size={20} className="text-[#cf5c2a]" />
                            {city.name} - {city.region || 'Rio Grande do Sul'}
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                    {city.operators && city.operators.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {city.operators.map(op => (
                                <div key={op.hashid} className="border border-gray-200 dark:border-gray-750 rounded-lg p-6 hover:shadow-md transition">
                                    <h3 className="font-bold text-xl mb-1 text-gray-800 dark:text-white">{op.name}</h3>
                                    <div className="inline-block px-3 py-1 bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300 text-xs font-bold rounded-full mb-4">
                                        {op.type}
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                                        {op.show && <p><strong>Endereço:</strong> {op.address}</p>}
                                        {!op.show && <p className="italic text-gray-400 dark:text-gray-500">Endereço não público</p>}
                                        {op.cnpj && <p><strong>CNPJ:</strong> {op.cnpj}</p>}
                                        {(op.lat || op.lng) && (
                                            <p className="flex items-center gap-1 mt-2 text-[#cf5c2a] dark:text-orange-400">
                                                <MapPin size={16} />
                                                Localização Mapeada
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                            <svg className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-650 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                            <p className="text-xl font-medium mb-2">Nenhum operador registrado</p>
                            <p>Ainda não há prestadores de serviço turísticos ativos registrados para este município.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
