import TopBar from "@/Components/Main/TopBar";
import PageBanner from "@/Components/Main/PageBanner";
import { Building2, MapPin } from "lucide-react";

export default function CityOperatorsPage({ city }) {
    return (
        <div className="min-h-screen bg-surface-muted dark:bg-surface-dark text-ink dark:text-ink-dark font-sans transition-colors duration-300">
            <TopBar />

            <PageBanner
                title="Operadores de Turismo"
                subtitle={
                    <span className="flex items-center gap-2">
                        <MapPin size={20} className="text-accent" aria-hidden="true" />
                        {city.name} - {city.region || 'Rio Grande do Sul'}
                    </span>
                }
                back={{ href: route('municipio', { public_id: city.public_id }), label: `Voltar para ${city.name}` }}
            />

            <div className="max-w-6xl mx-auto px-6 py-12">
                {city.operators && city.operators.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {city.operators.map(op => (
                            <div key={op.public_id} className="bg-surface dark:bg-surface-dark-raised rounded-2xl p-6 border border-primary-100 dark:border-primary-900 shadow-sm">
                                <h3 className="font-display font-bold text-xl mb-2 text-primary dark:text-ink-dark">{op.name}</h3>
                                <div className="inline-block px-3 py-1 bg-accent-50 dark:bg-primary-900 text-accent-700 dark:text-accent-300 text-xs font-bold rounded-full mb-4">
                                    {op.type}
                                </div>
                                <div className="space-y-2 text-sm text-ink-muted dark:text-ink-dark-muted">
                                    {op.show && <p><strong className="text-ink dark:text-ink-dark">Endereço:</strong> {op.address}</p>}
                                    {!op.show && <p className="italic">Endereço não público</p>}
                                    {(op.lat || op.lng) && (
                                        <p className="flex items-center gap-1 mt-2 font-semibold text-primary dark:text-primary-300">
                                            <MapPin size={16} aria-hidden="true" />
                                            Localização Mapeada
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-surface dark:bg-surface-dark-raised rounded-2xl border border-primary-100 dark:border-primary-900 shadow-sm text-center py-20 px-6">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent-50 dark:bg-primary-900 flex items-center justify-center">
                            <Building2 className="w-8 h-8 text-accent-700 dark:text-accent" aria-hidden="true" />
                        </div>
                        <p className="font-display text-xl font-bold text-primary dark:text-ink-dark mb-2">Nenhum operador registrado</p>
                        <p className="text-ink-muted dark:text-ink-dark-muted">Ainda não há prestadores de serviço turísticos ativos registrados para este município.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
