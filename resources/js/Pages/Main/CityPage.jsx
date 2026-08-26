import TopBar from "@/Components/Main/TopBar";
import { Link } from "@inertiajs/react";
import { ArrowLeft, MapPin, Calendar } from "lucide-react";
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
                html: `<div style="background-color: #cf5c2a; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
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

    const spotsWithCoords = (city.spots || []).filter(s => s.lat && s.lng && s.show).map(s => ({ ...s, key: `s-${s.id}` }));
    const opsWithCoords = (city.operators || []).filter(o => o.lat && o.lng && o.show).map(o => ({ ...o, key: `o-${o.id}` }));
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

    return (
        <div className="min-h-screen bg-[#F6F5F0] dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
            <TopBar />

            {/* Hero Section */}
            <header className="relative h-[65vh] w-full flex flex-col justify-center bg-gray-900">
                {city.image && (
                    <img
                        src={city.image}
                        alt={city.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                    />
                )}
                <div className="absolute inset-0 bg-black/40"></div>

                <Link 
                    href="/#municipios" 
                    className="absolute top-28 left-8 z-30 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-all duration-300 shadow-xl group border border-white/20"
                    title="Voltar para Municípios"
                >
                    <ArrowLeft size={24} strokeWidth={2.5} className="group-hover:-translate-x-1 transition-transform" />
                </Link>

                <div className="relative z-10 max-w-6xl mx-auto w-full px-6 mt-16">
                    <p className="text-sm text-gray-200 font-medium tracking-wide mb-2">
                        Destinos &gt; {city.region || 'Rio Grande do Sul'}
                    </p>
                    <h1 className="text-6xl font-extrabold text-white mb-4 drop-shadow-lg">
                        {city.name}
                    </h1>
                    <p className="max-w-2xl text-lg text-gray-100 drop-shadow">
                        Conheça os atrativos, infraestrutura e indicadores turísticos do município de {city.name}.
                    </p>
                </div>
            </header>

            {/* Floating Info Bar */}
            <div className="relative z-20 max-w-5xl mx-auto -mt-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 flex items-center justify-between px-8 border border-gray-100 dark:border-gray-700">
                <div className="flex gap-8 flex-wrap">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center text-green-600 dark:text-green-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"></path></svg>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase">Sinal Celular</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Excelente (4G/5G)</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center text-green-600 dark:text-green-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"></path></svg>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase">Wi-Fi Público</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Disponível em Praças</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center text-green-600 dark:text-green-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase">Pagamento</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Cartões e Pix</p>
                        </div>
                    </div>
                </div>
                <a href="#municipios" className="bg-[#9c4b2a] hover:bg-[#7a391f] text-white px-6 py-3 rounded-md font-semibold flex items-center gap-2 transition-colors">
                    Explorar Atrações
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </a>
            </div>

            {/* Panorama de Indicadores (Tabelona com Selects) */}
            <section className="max-w-6xl mx-auto mt-20 mb-16 px-6">
                <div className="flex justify-between items-end mb-6 flex-wrap gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-[#9c4b2a] dark:text-orange-400 mb-2">Panorama de Indicadores</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md">Dados oficiais históricos integrados do IBGE com filtros por ano disponíveis por indicador.</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-150 dark:border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#EAE8E0] dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-xs font-bold uppercase tracking-wider">
                                    <th className="px-6 py-4">Indicador</th>
                                    <th className="px-6 py-4 w-48 font-semibold">Ano de Referência</th>
                                    <th className="px-6 py-4 font-semibold">Valor Registrado</th>
                                    <th className="px-6 py-4 font-semibold">Órgão / Fonte</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                                {/* População Residente */}
                                <tr className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">População Residente</td>
                                    <td className="px-6 py-4">
                                        {populationYears.length > 0 ? (
                                            <select 
                                                value={yearPop} 
                                                onChange={(e) => setYearPop(e.target.value)}
                                                className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-orange-500 dark:text-white"
                                            >
                                                {populationYears.map(year => (
                                                    <option key={`pop-${year}`} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-450 italic">Sem anos disponíveis</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-lg text-gray-850 dark:text-gray-200">
                                        {getValPop()}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">IBGE (Censo Demográfico)</td>
                                </tr>

                                {/* PIB Municipal */}
                                <tr className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">PIB Municipal</td>
                                    <td className="px-6 py-4">
                                        {pibYears.length > 0 ? (
                                            <select 
                                                value={yearPib} 
                                                onChange={(e) => setYearPib(e.target.value)}
                                                className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-orange-500 dark:text-white"
                                            >
                                                {pibYears.map(year => (
                                                    <option key={`pib-${year}`} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-450 italic">Sem anos disponíveis</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-lg text-gray-850 dark:text-gray-200">
                                        {getValPib()}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">IBGE (PIB dos Municípios)</td>
                                </tr>

                                {/* VAB de Serviços */}
                                <tr className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">VAB de Serviços</td>
                                    <td className="px-6 py-4">
                                        {vabYears.length > 0 ? (
                                            <select 
                                                value={yearVab} 
                                                onChange={(e) => setYearVab(e.target.value)}
                                                className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-orange-500 dark:text-white"
                                            >
                                                {vabYears.map(year => (
                                                    <option key={`vab-${year}`} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-450 italic">Sem anos disponíveis</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-lg text-gray-850 dark:text-gray-200">
                                        {getValVab()}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">IBGE (Valor Adicionado Bruto)</td>
                                </tr>

                                {/* Empresas de Turismo Ativas */}
                                <tr className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">Empresas (Turismo)</td>
                                    <td className="px-6 py-4">
                                        {companiesYears.length > 0 ? (
                                            <select 
                                                value={yearEmp} 
                                                onChange={(e) => setYearEmp(e.target.value)}
                                                className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-orange-500 dark:text-white"
                                            >
                                                {companiesYears.map(year => (
                                                    <option key={`emp-${year}`} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-450 italic">Sem anos disponíveis</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-lg text-gray-850 dark:text-gray-200">
                                        {getValEmp()}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">IBGE (CEMPRE)</td>
                                </tr>

                                {/* Pessoal Ocupado no Turismo */}
                                <tr className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">Pessoal Ocupado no Turismo</td>
                                    <td className="px-6 py-4">
                                        {personnelYears.length > 0 ? (
                                            <select 
                                                value={yearOcup} 
                                                onChange={(e) => setYearOcup(e.target.value)}
                                                className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-orange-500 dark:text-white"
                                            >
                                                {personnelYears.map(year => (
                                                    <option key={`ocup-${year}`} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-450 italic">Sem anos disponíveis</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-lg text-gray-850 dark:text-gray-200">
                                        {getValOcup()}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">IBGE (CEMPRE)</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Mercado de Trabalho Formal (CAGED) */}
            <section className="max-w-6xl mx-auto mb-24 px-6">
                <div className="flex justify-between items-end mb-6 flex-wrap gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-[#9c4b2a] dark:text-orange-400 mb-2">Mercado de Trabalho Formal</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md">Estatísticas de emprego formal consolidadas do Ministério do Trabalho (CAGED).</p>
                    </div>
                    {uniqueCompetencias.length > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-650 dark:text-gray-350">Competência:</span>
                            <select 
                                value={selectedCompetencia}
                                onChange={(e) => setSelectedCompetencia(e.target.value)}
                                className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-750 text-sm rounded-lg px-3 py-1.5 font-semibold text-gray-750 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                            >
                                {uniqueCompetencias.map(comp => (
                                    <option key={`comp-${comp}`} value={comp}>{formatCompetencia(comp)}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {uniqueCompetencias.length > 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-150 dark:border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#EAE8E0] dark:bg-gray-900 text-gray-700 dark:text-gray-300 text-xs font-bold uppercase tracking-wider">
                                        <th className="px-6 py-4">Setor CNAE</th>
                                        <th className="px-6 py-4 text-center">Admissões</th>
                                        <th className="px-6 py-4 text-center">Desligamentos</th>
                                        <th className="px-6 py-4 text-center">Saldo Líquido</th>
                                        <th className="px-6 py-4 text-center">Estoque Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                                    {getCagedRecordsForSelected().map(rec => (
                                        <tr key={rec.id} className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors">
                                            <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                                                {getCnaeLabel(rec.cnae_codigo)}
                                            </td>
                                            <td className="px-6 py-4 text-center font-medium text-green-700 dark:text-green-400">
                                                {formatNumber(rec.admissoes)}
                                            </td>
                                            <td className="px-6 py-4 text-center font-medium text-red-600 dark:text-red-400">
                                                {formatNumber(rec.desligamentos)}
                                            </td>
                                            <td className={`px-6 py-4 text-center font-bold ${rec.saldo >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {rec.saldo >= 0 ? `+${formatNumber(rec.saldo)}` : formatNumber(rec.saldo)}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-gray-800 dark:text-gray-200">
                                                {formatNumber(rec.estoque)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-10 text-center shadow-sm">
                        <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhum registro de emprego formal (CAGED) disponível para esta localidade.</p>
                    </div>
                )}
            </section>

            {/* Explore o Território */}
            <section className="bg-[#EFECE4] dark:bg-gray-800/50 py-20 border-y border-[#e2dec9] dark:border-gray-700" id="municipios">
                <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                    <div className="lg:col-span-1">
                        <h2 className="text-3xl font-bold text-[#9c4b2a] dark:text-orange-400 mb-4">Explore o Território</h2>
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-8">Navegue pelos principais pontos turísticos, geossítios e equipamentos culturais de {city.name}.</p>

                        {city.spots && city.spots.length > 0 ? (
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                {city.spots.map(spot => (
                                    <div key={`spot-${spot.hashid}`} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition">
                                        <div className="w-10 h-10 bg-orange-100 dark:bg-orange-950 rounded-full text-[#cf5c2a] dark:text-orange-400 flex items-center justify-center flex-shrink-0">
                                            <MapPin size={20} />
                                        </div>
                                        <div className="flex-grow">
                                            <h4 className="font-bold text-gray-800 dark:text-white text-sm">{spot.name}</h4>
                                            <p className="text-xs text-green-700 dark:text-green-400 font-semibold mb-0.5">{spot.type}</p>
                                            {spot.show && <p className="text-xs text-gray-500 dark:text-gray-400">{spot.address}</p>}
                                            {spot.external_link && (
                                                <a 
                                                    href={spot.external_link} 
                                                    target="_blank" 
                                                    rel="noreferrer" 
                                                    className="inline-block mt-2 text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline"
                                                >
                                                    Acessar site oficial &rarr;
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white/50 dark:bg-gray-800/30 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center text-gray-500">
                                <svg className="w-8 h-8 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                <p className="font-semibold text-gray-700 dark:text-gray-300">Nenhum ponto registrado</p>
                                <p className="text-sm mt-1 dark:text-gray-400">Os pontos turísticos deste município ainda não foram cadastrados.</p>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-2 relative h-[500px] bg-[#dbe8ed] dark:bg-gray-900 rounded-xl overflow-hidden border border-[#c4d6de] dark:border-gray-700 shadow-inner z-0">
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
                                                <strong className="text-[#cf5c2a] block mb-1">{item.name}</strong>
                                                <span className="text-xs font-semibold bg-gray-100 px-2 py-0.5 rounded text-gray-600 block mb-1">{item.type}</span>
                                                {item.show && <span className="text-gray-500 block">{item.address}</span>}
                                            </div>
                                        </MapComponents.Popup>
                                    </MapComponents.Marker>
                                ))}
                            </MapComponents.MapContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg shadow-sm border border-white/50 dark:border-gray-700 max-w-sm">
                                    <div className="bg-[#9c4b2a] w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                                    </div>
                                    <h3 className="font-bold text-gray-800 dark:text-white text-lg">Mapa Interativo</h3>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Carregando mapa ou sem localizações registradas.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Eventos e Festividades */}
            <section className="max-w-6xl mx-auto py-20 px-6 border-b border-gray-200 dark:border-gray-700">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-[#9c4b2a] dark:text-orange-400 mb-2">Calendário de Eventos</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Festividades, feiras e eventos locais agendados para este município.</p>
                </div>

                {city.events && city.events.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {city.events.map(event => (
                            <div key={event.hashid} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                                <div>
                                    <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">{event.name}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4"><strong>Local:</strong> {event.local}</p>
                                </div>
                                <div className="text-xs text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-full inline-block self-start">
                                    {new Date(event.start_date).toLocaleDateString('pt-BR')} {event.end_date !== event.start_date && ` - ${new Date(event.end_date).toLocaleDateString('pt-BR')}`}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-10 text-center shadow-sm">
                        <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhum evento registrado para este município.</p>
                    </div>
                )}
            </section>

            {/* Operadores de Turismo */}
            <section className="max-w-6xl mx-auto py-20 px-6">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-[#9c4b2a] dark:text-orange-400 mb-2">Operadores de Turismo</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Prestadores de serviço registrados no CADASTUR.</p>
                    </div>
                </div>

                {city.operators && city.operators.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {city.operators.map(op => (
                            <div key={op.hashid} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm hover:shadow-md transition">
                                <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">{op.name}</h3>
                                <p className="text-sm text-green-700 dark:text-green-400 font-semibold mb-3">{op.type}</p>
                                {op.show && <p className="text-sm text-gray-600 dark:text-gray-300 mb-1"><strong>Endereço:</strong> {op.address}</p>}
                                {!op.show && <p className="text-sm text-gray-400 dark:text-gray-500 italic mb-1">Endereço não público</p>}
                                {op.cnpj && <p className="text-sm text-gray-600 dark:text-gray-300"><strong>CNPJ:</strong> {op.cnpj}</p>}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-10 text-center shadow-sm">
                        <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhum operador de turismo registrado ainda nesta localidade.</p>
                    </div>
                )}

                <div className="mt-8 text-center">
                    <Link href={route('municipio.operators', { hashid: city.hashid })} className="text-green-700 dark:text-green-400 font-semibold text-sm hover:underline inline-flex items-center gap-1">
                        Ver todos os prestadores cadastrados
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-12 px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-1 md:col-span-1">
                        <h4 className="text-[#9c4b2a] dark:text-orange-400 font-bold text-lg mb-4">Caminhos do Sul</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            O Observatório de Turismo da Quarta Colônia é uma initiative de pesquisa e desenvolvimento para o fortalecimento do turismo regional.
                        </p>
                    </div>
                    <div>
                        <h5 className="font-bold text-gray-800 dark:text-white text-sm mb-4">Parceiros</h5>
                        <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-2">
                            <li>UFSM</li>
                            <li>IFFar</li>
                            <li>CNPq</li>
                        </ul>
                    </div>
                    <div>
                        <h5 className="font-bold text-gray-800 dark:text-white text-sm mb-4">Social</h5>
                        <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-2">
                            <li>Instagram</li>
                            <li>LinkedIn</li>
                            <li>Newsletter</li>
                        </ul>
                    </div>
                    <div>
                        <h5 className="font-bold text-gray-800 dark:text-white text-sm mb-4">Newsletter</h5>
                        <div className="flex">
                            <input
                                type="email"
                                placeholder="Seu e-mail"
                                className="bg-[#f2f0e9] dark:bg-gray-700 border-none text-sm px-4 py-2 w-full focus:ring-0 rounded-l outline-none text-gray-800 dark:text-white"
                            />
                            <button className="bg-[#9c4b2a] px-4 py-2 rounded-r flex items-center justify-center text-white">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}