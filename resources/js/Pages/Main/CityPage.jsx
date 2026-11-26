import TopBar from "@/Components/Main/TopBar";
import SectionHeading from "@/Components/Main/SectionHeading";
import { Link } from "@inertiajs/react";
import { ArrowLeft, ArrowRight, MapPin, Calendar, Map as MapIcon } from "lucide-react";
import { useState, useEffect } from "react";
import 'leaflet/dist/leaflet.css';

export default function CityPage({ city }) {
    const [MapComponents, setMapComponents] = useState(null);

    // Filter available years for each metric (where the value is not null)
    const ibgeHistory = city.ibge_history || [];

    const populationYears = ibgeHistory
        .filter(item => item.populacao_total !== null && item.populacao_total !== undefined)
        .map(item => item.ano_referencia);

    const pibYears = ibgeHistory
        .filter(item => item.pib_total !== null && item.pib_total !== undefined)
        .map(item => item.ano_referencia);

    const vabYears = ibgeHistory
        .filter(item => item.vab_servicos !== null && item.vab_servicos !== undefined)
        .map(item => item.ano_referencia);

    const companiesYears = ibgeHistory
        .filter(item => item.empresas_turismo_ativas !== null && item.empresas_turismo_ativas !== undefined)
        .map(item => item.ano_referencia);

    const personnelYears = ibgeHistory
        .filter(item => item.pessoal_ocupado_turismo !== null && item.pessoal_ocupado_turismo !== undefined)
        .map(item => item.ano_referencia);

    const [yearPop, setYearPop] = useState("");
    const [yearPib, setYearPib] = useState("");
    const [yearVab, setYearVab] = useState("");
    const [yearEmp, setYearEmp] = useState("");
    const [yearOcup, setYearOcup] = useState("");

    // Initialize states when historical data is loaded
    useEffect(() => {
        if (populationYears.length > 0) setYearPop(populationYears[0]);
        if (pibYears.length > 0) setYearPib(pibYears[0]);
        if (vabYears.length > 0) setYearVab(vabYears[0]);
        if (companiesYears.length > 0) setYearEmp(companiesYears[0]);
        if (personnelYears.length > 0) setYearOcup(personnelYears[0]);
    }, [city.ibge_history]);

    const getValPop = () => {
        const record = ibgeHistory.find(item => Number(item.ano_referencia) === Number(yearPop));
        return record ? formatNumber(record.populacao_total) : '--';
    };

    const getValPib = () => {
        const record = ibgeHistory.find(item => Number(item.ano_referencia) === Number(yearPib));
        return record ? `R$ ${formatNumber(record.pib_total)} mil` : '--';
    };

    const getValVab = () => {
        const record = ibgeHistory.find(item => Number(item.ano_referencia) === Number(yearVab));
        return record ? `R$ ${formatNumber(record.vab_servicos)} mil` : '--';
    };

    const getValEmp = () => {
        const record = ibgeHistory.find(item => Number(item.ano_referencia) === Number(yearEmp));
        return record ? formatNumber(record.empresas_turismo_ativas) : '--';
    };

    const getValOcup = () => {
        const record = ibgeHistory.find(item => Number(item.ano_referencia) === Number(yearOcup));
        return record ? formatNumber(record.pessoal_ocupado_turismo) : '--';
    };

    // CAGED state
    const cageds = city.cageds || [];
    const uniqueCompetencias = [...new Set(cageds.map(c => c.competencia))].sort().reverse();
    const [selectedCompetencia, setSelectedCompetencia] = useState("");

    useEffect(() => {
        if (uniqueCompetencias.length > 0) {
            setSelectedCompetencia(uniqueCompetencias[0]);
        }
    }, [city.cageds]);

    const formatCompetencia = (comp) => {
        if (!comp || comp.length !== 6) return comp;
        const ano = comp.substring(0, 4);
        const mes = comp.substring(4, 6);
        const meses = {
            "01": "Janeiro", "02": "Fevereiro", "03": "Março", "04": "Abril",
            "05": "Maio", "06": "Junho", "07": "Julho", "08": "Agosto",
            "09": "Setembro", "10": "Outubro", "11": "Novembro", "12": "Dezembro"
        };
        return `${meses[mes] || mes}/${ano}`;
    };

    const getCagedRecordsForSelected = () => {
        return cageds.filter(c => c.competencia === selectedCompetencia);
    };

    const getCnaeLabel = (cnae) => {
        const labels = {
            "55108": "Meios de Hospedagem (Hotéis/Pousadas)",
            "56112": "Restaurantes e Serviços de Alimentação",
            "79112": "Agências de Viagens",
            "79121": "Operadores Turísticos"
        };
        return labels[cnae] || `CNAE ${cnae}`;
    };

    useEffect(() => {
        // Lazy load Leaflet dynamically on mount (client-side only)
        Promise.all([
            import('react-leaflet'),
            import('leaflet')
        ]).then(([reactLeaflet, leaflet]) => {
            const L = leaflet.default;
            const customMarker = new L.divIcon({
                className: 'custom-icon',
                html: `<div style="background-color: #E26739; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
                iconSize: [14, 14],
                iconAnchor: [7, 7]
            });
            setMapComponents({
                MapContainer: reactLeaflet.MapContainer,
                TileLayer: reactLeaflet.TileLayer,
                Marker: reactLeaflet.Marker,
                Popup: reactLeaflet.Popup,
                icon: customMarker
            });
        });
    }, []);

    const spotsWithCoords = (city.spots || []).filter(s => s.lat && s.lng && s.show).map(s => ({ ...s, key: `s-${s.public_id}` }));
    const opsWithCoords = (city.operators || []).filter(o => o.lat && o.lng && o.show).map(o => ({ ...o, key: `o-${o.public_id}` }));
    const mapItems = [...spotsWithCoords, ...opsWithCoords];
    const mapCenter = mapItems.length > 0 ? [parseFloat(mapItems[0].lat), parseFloat(mapItems[0].lng)] : [-29.684, -53.806];

    // bounds locking around Quarta Colonia region
    const regionalBounds = [
        [-30.2, -54.3],
        [-29.0, -52.7]
    ];

    const formatNumber = (num) => {
        if (num === null || num === undefined) return '--';
        return Number(num).toLocaleString('pt-BR');
    };

    const formatGrowth = (growth) => {
        if (growth === null || growth === undefined) return '--';
        const num = Number(growth);
        return num > 0 ? `+${num}%` : `${num}%`;
    };

    const tableCardClass = "bg-surface dark:bg-surface-dark-raised rounded-2xl shadow-sm border border-primary-100 dark:border-primary-900 overflow-hidden";
    const theadRowClass = "bg-primary-50 dark:bg-surface-dark text-primary-800 dark:text-primary-200 text-xs font-bold uppercase tracking-wider";
    const rowClass = "hover:bg-surface-muted dark:hover:bg-surface-dark transition-colors";
    const yearSelectClass = "bg-surface dark:bg-surface-dark border border-primary-200 dark:border-primary-800 rounded-lg px-2.5 py-1.5 text-xs text-ink dark:text-ink-dark focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent";
    const noYearsClass = "text-xs text-ink-muted dark:text-ink-dark-muted italic";
    const valueClass = "px-6 py-4 font-bold text-lg text-primary dark:text-ink-dark";
    const sourceClass = "px-6 py-4 text-xs text-ink-muted dark:text-ink-dark-muted";
    const emptyCardClass = "bg-surface dark:bg-surface-dark-raised border border-primary-100 dark:border-primary-900 rounded-2xl p-10 text-center shadow-sm";
    const cardClass = "bg-surface dark:bg-surface-dark-raised border border-primary-100 dark:border-primary-900 rounded-2xl p-6 shadow-sm";

    return (
        <div className="min-h-screen bg-surface dark:bg-surface-dark text-ink dark:text-ink-dark font-sans transition-colors duration-300">
            <TopBar />

            {/* Hero Section */}
            <header className="relative h-[65vh] w-full flex flex-col justify-center bg-primary-950">
                {city.image && (
                    <img
                        src={city.image}
                        alt={city.name}
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-primary-950/50"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-950/40 to-transparent"></div>

                <Link
                    href="/#municipios"
                    className="absolute top-28 left-6 sm:left-8 z-30 p-3 bg-primary-950/40 hover:bg-primary-950/60 backdrop-blur-md rounded-full text-white transition-all duration-300 shadow-xl group border border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    title="Voltar para Municípios"
                    aria-label="Voltar para Municípios"
                >
                    <ArrowLeft size={24} strokeWidth={2.5} className="group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
                </Link>

                <div className="relative z-10 max-w-6xl mx-auto w-full px-6 mt-16">
                    <p className="text-sm text-primary-100 font-medium tracking-wide mb-2">
                        Destinos &gt; {city.region || 'Rio Grande do Sul'}
                    </p>
                    <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-4 drop-shadow-lg leading-tight">
                        {city.name}
                    </h1>
                    <p className="max-w-2xl text-lg text-primary-50 drop-shadow">
                        Conheça os atrativos, infraestrutura e indicadores turísticos do município de {city.name}.
                    </p>
                </div>
            </header>

            {/* Panorama de Indicadores (Tabelona com Selects) */}
            <section className="bg-surface-muted dark:bg-surface-dark-muted py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <SectionHeading
                        align="left"
                        title="Panorama de Indicadores"
                        subtitle="Dados oficiais históricos integrados do IBGE com filtros por ano disponíveis por indicador."
                    />

                    <div className={tableCardClass}>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className={theadRowClass}>
                                        <th className="px-6 py-4">Indicador</th>
                                        <th className="px-6 py-4 w-48 font-semibold">Ano de Referência</th>
                                        <th className="px-6 py-4 font-semibold">Valor Registrado</th>
                                        <th className="px-6 py-4 font-semibold">Órgão / Fonte</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-primary-100 dark:divide-primary-900 text-sm">
                                    {/* População Residente */}
                                    <tr className={rowClass}>
                                        <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">População Residente</td>
                                        <td className="px-6 py-4">
                                            {populationYears.length > 0 ? (
                                                <select
                                                    value={yearPop}
                                                    onChange={(e) => setYearPop(e.target.value)}
                                                    aria-label="Ano de referência da população"
                                                    className={yearSelectClass}
                                                >
                                                    {populationYears.map(year => (
                                                        <option key={`pop-${year}`} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={noYearsClass}>Sem anos disponíveis</span>
                                            )}
                                        </td>
                                        <td className={valueClass}>
                                            {getValPop()}
                                        </td>
                                        <td className={sourceClass}>IBGE (Censo Demográfico)</td>
                                    </tr>

                                    {/* PIB Municipal */}
                                    <tr className={rowClass}>
                                        <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">PIB Municipal</td>
                                        <td className="px-6 py-4">
                                            {pibYears.length > 0 ? (
                                                <select
                                                    value={yearPib}
                                                    onChange={(e) => setYearPib(e.target.value)}
                                                    aria-label="Ano de referência do PIB"
                                                    className={yearSelectClass}
                                                >
                                                    {pibYears.map(year => (
                                                        <option key={`pib-${year}`} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={noYearsClass}>Sem anos disponíveis</span>
                                            )}
                                        </td>
                                        <td className={valueClass}>
                                            {getValPib()}
                                        </td>
                                        <td className={sourceClass}>IBGE (PIB dos Municípios)</td>
                                    </tr>

                                    {/* VAB de Serviços */}
                                    <tr className={rowClass}>
                                        <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">VAB de Serviços</td>
                                        <td className="px-6 py-4">
                                            {vabYears.length > 0 ? (
                                                <select
                                                    value={yearVab}
                                                    onChange={(e) => setYearVab(e.target.value)}
                                                    aria-label="Ano de referência do VAB de serviços"
                                                    className={yearSelectClass}
                                                >
                                                    {vabYears.map(year => (
                                                        <option key={`vab-${year}`} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={noYearsClass}>Sem anos disponíveis</span>
                                            )}
                                        </td>
                                        <td className={valueClass}>
                                            {getValVab()}
                                        </td>
                                        <td className={sourceClass}>IBGE (Valor Adicionado Bruto)</td>
                                    </tr>

                                    {/* Empresas de Turismo Ativas */}
                                    <tr className={rowClass}>
                                        <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">Empresas (Turismo)</td>
                                        <td className="px-6 py-4">
                                            {companiesYears.length > 0 ? (
                                                <select
                                                    value={yearEmp}
                                                    onChange={(e) => setYearEmp(e.target.value)}
                                                    aria-label="Ano de referência das empresas de turismo"
                                                    className={yearSelectClass}
                                                >
                                                    {companiesYears.map(year => (
                                                        <option key={`emp-${year}`} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={noYearsClass}>Sem anos disponíveis</span>
                                            )}
                                        </td>
                                        <td className={valueClass}>
                                            {getValEmp()}
                                        </td>
                                        <td className={sourceClass}>IBGE (CEMPRE)</td>
                                    </tr>

                                    {/* Pessoal Ocupado no Turismo */}
                                    <tr className={rowClass}>
                                        <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">Pessoal Ocupado no Turismo</td>
                                        <td className="px-6 py-4">
                                            {personnelYears.length > 0 ? (
                                                <select
                                                    value={yearOcup}
                                                    onChange={(e) => setYearOcup(e.target.value)}
                                                    aria-label="Ano de referência do pessoal ocupado no turismo"
                                                    className={yearSelectClass}
                                                >
                                                    {personnelYears.map(year => (
                                                        <option key={`ocup-${year}`} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={noYearsClass}>Sem anos disponíveis</span>
                                            )}
                                        </td>
                                        <td className={valueClass}>
                                            {getValOcup()}
                                        </td>
                                        <td className={sourceClass}>IBGE (CEMPRE)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mercado de Trabalho Formal (CAGED) */}
            <section className="bg-surface dark:bg-surface-dark py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="flex justify-between items-end flex-wrap gap-x-4">
                        <SectionHeading
                            align="left"
                            title="Mercado de Trabalho Formal"
                            subtitle="Estatísticas de emprego formal consolidadas do Ministério do Trabalho (CAGED)."
                        />
                        {uniqueCompetencias.length > 0 && (
                            <div className="flex items-center gap-2 mb-12">
                                <label htmlFor="caged-competencia" className="text-sm font-bold text-ink-muted dark:text-ink-dark-muted">Competência:</label>
                                <select
                                    id="caged-competencia"
                                    value={selectedCompetencia}
                                    onChange={(e) => setSelectedCompetencia(e.target.value)}
                                    className="bg-surface dark:bg-surface-dark-raised border border-primary-200 dark:border-primary-800 text-sm rounded-lg px-3 py-2 font-semibold text-ink dark:text-ink-dark focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent"
                                >
                                    {uniqueCompetencias.map(comp => (
                                        <option key={`comp-${comp}`} value={comp}>{formatCompetencia(comp)}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {uniqueCompetencias.length > 0 ? (
                        <div className={tableCardClass}>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className={theadRowClass}>
                                            <th className="px-6 py-4">Setor CNAE</th>
                                            <th className="px-6 py-4 text-center">Admissões</th>
                                            <th className="px-6 py-4 text-center">Desligamentos</th>
                                            <th className="px-6 py-4 text-center">Saldo Líquido</th>
                                            <th className="px-6 py-4 text-center">Estoque Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-primary-100 dark:divide-primary-900 text-sm">
                                        {getCagedRecordsForSelected().map(rec => (
                                            <tr key={rec.public_id} className={rowClass}>
                                                <td className="px-6 py-4 font-semibold text-ink dark:text-ink-dark">
                                                    {getCnaeLabel(rec.cnae_codigo)}
                                                </td>
                                                <td className="px-6 py-4 text-center font-medium text-green-700 dark:text-green-400">
                                                    {formatNumber(rec.admissoes)}
                                                </td>
                                                <td className="px-6 py-4 text-center font-medium text-red-600 dark:text-red-300">
                                                    {formatNumber(rec.desligamentos)}
                                                </td>
                                                <td className={`px-6 py-4 text-center font-bold ${rec.saldo >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-300'}`}>
                                                    {rec.saldo >= 0 ? `+${formatNumber(rec.saldo)}` : formatNumber(rec.saldo)}
                                                </td>
                                                <td className="px-6 py-4 text-center font-bold text-primary dark:text-ink-dark">
                                                    {formatNumber(rec.estoque)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className={emptyCardClass}>
                            <p className="text-ink-muted dark:text-ink-dark-muted font-medium">Nenhum registro de emprego formal (CAGED) disponível para esta localidade.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Explore o Território */}
            <section className="bg-surface-muted dark:bg-surface-dark-muted py-20 px-6 border-y border-primary-100 dark:border-primary-900" id="municipios">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                    <div className="lg:col-span-1">
                        <SectionHeading
                            align="left"
                            title="Explore o Território"
                            subtitle={`Navegue pelos principais pontos turísticos, geossítios e equipamentos culturais de ${city.name}.`}
                        />

                        {city.spots && city.spots.length > 0 ? (
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                {city.spots.map(spot => (
                                    <div key={`spot-${spot.public_id}`} className="bg-surface dark:bg-surface-dark-raised p-4 rounded-2xl shadow-sm border border-primary-100 dark:border-primary-900 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-accent-50 dark:bg-primary-900 rounded-xl text-accent-700 dark:text-accent flex items-center justify-center flex-shrink-0">
                                            <MapPin size={20} aria-hidden="true" />
                                        </div>
                                        <div className="flex-grow">
                                            <h4 className="font-display font-bold text-primary dark:text-ink-dark">{spot.name}</h4>
                                            <p className="text-xs text-accent-700 dark:text-accent-300 font-semibold mb-0.5">{spot.type}</p>
                                            {spot.show && spot.address ? <p className="text-xs text-ink-muted dark:text-ink-dark-muted">{spot.address}</p> : null}
                                            {spot.external_link && (
                                                <a
                                                    href={spot.external_link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-primary dark:text-primary-300 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                                >
                                                    Acessar site oficial <ArrowRight size={14} aria-hidden="true" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-surface dark:bg-surface-dark-raised border border-dashed border-primary-200 dark:border-primary-800 rounded-2xl p-6 text-center">
                                <MapPin className="w-8 h-8 mx-auto text-accent-700 dark:text-accent mb-2" aria-hidden="true" />
                                <p className="font-semibold text-ink dark:text-ink-dark">Nenhum ponto registrado</p>
                                <p className="text-sm mt-1 text-ink-muted dark:text-ink-dark-muted">Os pontos turísticos deste município ainda não foram cadastrados.</p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-2 relative h-[500px] bg-primary-50 dark:bg-surface-dark rounded-2xl overflow-hidden border border-primary-100 dark:border-primary-900 shadow-inner z-0">
                        {mapItems.length > 0 && MapComponents ? (
                            <MapComponents.MapContainer
                                center={mapCenter}
                                zoom={12}
                                style={{ height: '100%', width: '100%', zIndex: 1 }}
                                maxBounds={regionalBounds}
                                maxBoundsViscosity={1.0}
                                minZoom={9}
                            >
                                <MapComponents.TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; OpenStreetMap'
                                />
                                {mapItems.map(item => (
                                    <MapComponents.Marker key={item.key} position={[parseFloat(item.lat), parseFloat(item.lng)]} icon={MapComponents.icon}>
                                        <MapComponents.Popup>
                                            <div className="text-sm">
                                                <strong className="text-primary-800 block mb-1">{item.name}</strong>
                                                <span className="text-xs font-semibold bg-primary-50 px-2 py-0.5 rounded text-primary-800 block mb-1">{item.type}</span>
                                                {item.show && <span className="text-ink-muted block">{item.address}</span>}
                                            </div>
                                        </MapComponents.Popup>
                                    </MapComponents.Marker>
                                ))}
                            </MapComponents.MapContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center p-6 bg-surface/80 dark:bg-surface-dark-raised/80 backdrop-blur-sm rounded-2xl shadow-sm border border-primary-100 dark:border-primary-900 max-w-sm">
                                    <div className="bg-primary w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <MapIcon className="w-6 h-6 text-white" aria-hidden="true" />
                                    </div>
                                    <h3 className="font-display font-bold text-primary dark:text-ink-dark text-lg">Mapa Interativo</h3>
                                    <p className="text-ink-muted dark:text-ink-dark-muted text-sm mt-1">Carregando mapa ou sem localizações registradas.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Eventos e Festividades */}
            <section className="bg-surface dark:bg-surface-dark py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <SectionHeading
                        align="left"
                        title="Calendário de Eventos"
                        subtitle="Festividades, feiras e eventos locais agendados para este município."
                    />

                    {city.events && city.events.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {city.events.map(event => (
                                <div key={event.public_id} className={`${cardClass} flex flex-col justify-between`}>
                                    <div>
                                        <h3 className="font-display font-bold text-xl mb-2 text-primary dark:text-ink-dark">{event.name}</h3>
                                        <p className="text-sm text-ink-muted dark:text-ink-dark-muted mb-4"><strong className="text-ink dark:text-ink-dark">Local:</strong> {event.local}</p>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-accent-700 dark:text-accent-300 bg-accent-50 dark:bg-primary-900 px-3 py-1.5 rounded-full">
                                        <Calendar size={14} aria-hidden="true" />
                                    {new Date(event.start_date).toLocaleDateString('pt-BR')} {event.end_date !== event.start_date && ` - ${new Date(event.end_date).toLocaleDateString('pt-BR')}`}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={emptyCardClass}>
                            <p className="text-ink-muted dark:text-ink-dark-muted font-medium">Nenhum evento registrado para este município.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Operadores de Turismo */}
            <section className="bg-surface-muted dark:bg-surface-dark-muted py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <SectionHeading
                        align="left"
                        title="Operadores de Turismo"
                        subtitle="Prestadores de serviço registrados no CADASTUR."
                    />

                    {city.operators && city.operators.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {city.operators.map(op => (
                                <div key={op.public_id} className={cardClass}>
                                    <h3 className="font-display font-bold text-xl mb-1 text-primary dark:text-ink-dark">{op.name}</h3>
                                    <p className="text-sm text-accent-700 dark:text-accent-300 font-semibold mb-3">{op.type}</p>
                                    {op.show && <p className="text-sm text-ink-muted dark:text-ink-dark-muted mb-1"><strong className="text-ink dark:text-ink-dark">Endereço:</strong> {op.address}</p>}
                                    {!op.show && <p className="text-sm text-ink-muted dark:text-ink-dark-muted italic mb-1">Endereço não público</p>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={emptyCardClass}>
                            <p className="text-ink-muted dark:text-ink-dark-muted font-medium">Nenhum operador de turismo registrado ainda nesta localidade.</p>
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <Link href={route('municipio.operators', { public_id: city.public_id })} className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-primary dark:text-primary-300 font-semibold text-sm hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                            Ver todos os prestadores cadastrados
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-primary-950 text-primary-200 py-12 px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-1 md:col-span-1">
                        <h4 className="font-display text-white font-bold text-lg mb-4">Caminhos do Sul</h4>
                        <p className="text-xs leading-relaxed">
                            O Observatório de Turismo da Quarta Colônia é uma initiative de pesquisa e desenvolvimento para o fortalecimento do turismo regional.
                        </p>
                    </div>
                    <div>
                        <h5 className="font-display font-bold text-white text-sm mb-4">Parceiros</h5>
                        <ul className="text-xs space-y-2">
                            <li>UFSM</li>
                            <li>IFFar</li>
                            <li>CNPq</li>
                        </ul>
                    </div>
                    <div>
                        <h5 className="font-display font-bold text-white text-sm mb-4">Social</h5>
                        <ul className="text-xs space-y-2">
                            <li>Instagram</li>
                            <li>LinkedIn</li>
                            <li>Newsletter</li>
                        </ul>
                    </div>
                    <div>
                        <h5 className="font-display font-bold text-white text-sm mb-4">Newsletter</h5>
                        <div className="flex">
                            <input
                                type="email"
                                placeholder="Seu e-mail"
                                aria-label="Seu e-mail"
                                className="bg-primary-900 border border-primary-800 text-sm px-4 py-2 w-full rounded-l-xl text-white placeholder:text-primary-200 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent"
                            />
                            <button
                                aria-label="Inscrever-se na newsletter"
                                className="bg-accent-600 hover:bg-accent-700 px-4 py-2 rounded-r-xl flex items-center justify-center text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950"
                            >
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
