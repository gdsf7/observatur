import TopBar from "@/Components/Main/TopBar";
import SectionHeading from "@/Components/Main/SectionHeading";
import { Link, useForm, usePage } from "@inertiajs/react";
import { useState, useEffect } from "react";
import {
    ArrowDown, ArrowRight, CheckCircle2, MapPin, Users, User,
    Calendar, FileText, Facebook, Instagram, Youtube,
    Phone, Mail, Map, Target, Sparkles
} from "lucide-react";
import fundo from "../../../../public/images/fundo.png";
import observatorio from "../../../../public/images/observatorio.png";
import logo_caminhos from "../../../../public/images/logo_caminhos.png";
import agudo from "../../../../public/images/agudo.jpg";
import faxinal from "../../../../public/images/faxinal_do_soturno.jpg";
import restinga from "../../../../public/images/restinga_seca.jpg";

// `stats` comes from Maincontroller::homeStats(): { cities, spots, operators, publications },
// each one a count from the database (the controller says which scope each count uses).
const buildIndicators = (stats = {}) => [
    { title: "Municípios da Quarta Colônia", value: stats.cities, icon: MapPin },
    { title: "Pontos Turísticos", value: stats.spots, icon: Map },
    { title: "Prestadores Turísticos", value: stats.operators, icon: Users },
    { title: "Publicações", value: stats.publications, icon: FileText },
];

const Silhouette = ({ name }) => {
    const paths = {
        'Agudo': 'M 10,25 Q 30,5 50,20 T 90,30 L 80,80 Q 50,90 20,70 Z',
        'Dona Francisca': 'M 20,10 Q 50,20 60,50 T 80,90 L 30,80 Q 10,40 20,10 Z',
        'Faxinal do Soturno': 'M 30,20 C 50,10 70,30 80,60 C 70,90 40,80 20,60 Z',
        'Ivorá': 'M 15,30 Q 40,10 70,25 T 85,75 L 45,85 Q 25,60 15,30 Z',
        'Nova Palma': 'M 40,10 Q 70,30 65,70 T 35,90 L 15,60 Q 20,30 40,10 Z',
        'Pinhal Grande': 'M 10,40 Q 30,15 80,20 T 90,80 L 50,90 Q 20,70 10,40 Z',
        'Restinga Sêca': 'M 25,15 Q 55,25 75,55 T 65,85 L 25,75 Q 15,45 25,15 Z',
        'Paraíso do Sul': 'M 30,10 Q 60,10 80,45 T 70,85 L 20,75 Q 30,40 30,10 Z',
        'Santa Maria': 'M 15,20 C 45,5 85,25 75,65 C 65,95 25,85 15,50 Z',
        'São João do Polêsine': 'M 35,25 Q 65,15 75,45 T 55,85 L 15,75 Q 15,45 35,25 Z',
        'Silveira Martins': 'M 20,20 Q 55,10 85,35 T 65,75 L 25,85 Q 15,55 20,20 Z',
    };
    const path = paths[name] || 'M 20,20 L 80,20 L 80,80 L 20,80 Z';

    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className="w-16 h-16 text-accent dark:text-accent-300 fill-current opacity-80 group-hover:scale-110 transition duration-300">
            <path d={path} stroke="currentColor" strokeWidth="2.5" fill="currentColor" fillOpacity="0.1" />
        </svg>
    );
};

export default function LandingPage({ cities, publications, researchers, stats }) {
    const { flash } = usePage().props;
    const newsletter = useForm({ email: '' });
    const indicators = buildIndicators(stats);

    const submitNewsletter = (e) => {
        e.preventDefault();
        newsletter.post(route('newsletter.subscribe'), {
            preserveScroll: true,
            onSuccess: () => newsletter.reset('email'),
        });
    };
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const bannerSlides = [
        { image: fundo, title: "Descubra os Caminhos do Sul" },
        { image: agudo, title: "Explore a Quarta Colônia" },
        { image: faxinal, title: "Vivencie a Nossa Cultura" },
        { image: restinga, title: "Mapeamento e Dados Turísticos" },
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % bannerSlides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen font-sans text-ink bg-surface dark:bg-surface-dark dark:text-ink-dark transition-colors duration-300">
            <TopBar />

            {/* Banner Slider */}
            <section className="relative w-full h-screen min-h-[560px] flex items-center justify-center bg-primary-950 overflow-hidden" id="inicio" >
                {bannerSlides.map((slide, idx) => (
                    <img
                        key={idx}
                        src={slide.image}
                        alt="Banner Background"
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
                    />
                ))}
                <div className="absolute inset-0 bg-primary-950/50 z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/40 to-transparent z-10"></div>

                {/* The three arcs of the logo, decorative */}
                <div aria-hidden="true" className="hidden md:block absolute -right-24 top-24 z-10 w-[28rem] h-56 overflow-hidden opacity-70">
                    <div className="absolute inset-x-0 top-0 h-[28rem] rounded-full border-[14px] border-accent"></div>
                    <div className="absolute inset-x-10 top-10 h-[23rem] rounded-full border-[14px] border-secondary"></div>
                    <div className="absolute inset-x-20 top-20 h-[18rem] rounded-full border-[14px] border-primary-300"></div>
                </div>

                <div className="relative z-20 flex flex-col items-center text-center px-6 mt-16 max-w-4xl">
                    <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg leading-tight">
                        {bannerSlides[currentImageIndex].title}
                    </h1>
                    <p className="text-lg md:text-xl text-primary-50 mb-10 max-w-2xl">
                        Explore dados, pesquisas e insights sobre turismo na Quarta Colônia e Centro do Rio Grande do Sul
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link href="/#municipios" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-accent-600 hover:bg-accent-700 text-white rounded-xl font-semibold transition duration-300 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950">
                            Explorar Municípios <ArrowRight className="w-5 h-5" aria-hidden="true" />
                        </Link>
                        <Link href="/#observatorio" className="px-8 py-3.5 border-2 border-white/80 text-white hover:bg-white hover:text-primary rounded-xl font-semibold transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                            Saiba Mais
                        </Link>
                    </div>
                </div>

                <div className="absolute bottom-8 z-20 animate-bounce">
                    <ArrowDown className="text-white w-6 h-6" />
                </div>
            </section>

            {/* O Observatório */}
            <section className="py-24 px-6 lg:px-20 bg-surface-muted dark:bg-surface-dark-muted" id="observatorio" >
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="relative">
                        <div aria-hidden="true" className="absolute -top-4 -left-4 w-full h-full rounded-3xl border-4 border-accent"></div>
                        <div className="relative w-full h-[400px] rounded-3xl overflow-hidden shadow-xl">
                            <img src={observatorio} alt="Equipe do Observatório" className="object-cover w-full h-full" />
                        </div>
                    </div>

                    <div className="space-y-8">
                        <SectionHeading
                            align="left"
                            eyebrow="O Observatório"
                            title="O Observatório de Turismo Caminhos do Sul"
                        />
                        <p className="-mt-6 text-ink-muted dark:text-ink-dark-muted text-lg leading-relaxed">
                            Criado em 2021 através de uma iniciativa do Instituto Federal de Educação, Ciência e Tecnologia Farroupilha (IFFar) e da Universidade Federal de Santa Maria (UFSM), o Observatório é financiado pelo CNPq.
                        </p>

                        <div className="bg-surface dark:bg-surface-dark-raised rounded-2xl p-6 border border-primary-100 dark:border-primary-900">
                            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-primary dark:text-primary-300 mb-2">
                                <Target className="w-5 h-5 text-accent" aria-hidden="true" />
                                Nosso Objetivo
                            </h3>
                            <p className="text-ink-muted dark:text-ink-dark-muted leading-relaxed">
                                Criar um sistema de informação e monitoramento da atividade turística nas IGRs Quarta Colônia e Centro do Rio Grande do Sul, facilitando o acesso a informações sobre oferta e demanda para subsidiar políticas públicas e ações no setor.
                            </p>
                        </div>

                        <div>
                            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-primary dark:text-primary-300 mb-4">
                                <Sparkles className="w-5 h-5 text-accent" aria-hidden="true" />
                                O que Fazemos
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-ink dark:text-ink-dark font-medium">
                                {[
                                    "Pesquisa de demanda turística", "Análise de dados de parceiros",
                                    "Acompanhamento de pesquisas acadêmicas", "Elaboração de boletins informativos",
                                    "Mapeamento da oferta turística", "Geoinformação turística"
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Equipe */}
            <section className="py-24 px-6 lg:px-20 bg-surface dark:bg-surface-dark" id="equipe">
                <SectionHeading
                    eyebrow="Equipe"
                    title="Nossa Equipe"
                    subtitle="Pesquisadores e coordenadores do Observatório Caminhos do Sul"
                />
                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {researchers && researchers.length > 0 ? (
                        researchers.map((member, i) => (
                            <div key={member.public_id || i} className="bg-surface-muted dark:bg-surface-dark-muted rounded-2xl p-6 text-center border border-primary-100 dark:border-primary-900 flex flex-col items-center shadow-sm">
                                {member.profile_photo_url ? (
                                    <img
                                        src={member.profile_photo_url}
                                        alt={`${member.first_name} ${member.last_name}`}
                                        className="w-24 h-24 rounded-full mb-4 object-cover ring-4 ring-accent-100 dark:ring-primary-900"
                                    />
                                ) : (
                                    <div className="w-24 h-24 rounded-full bg-primary-50 dark:bg-primary-900 flex items-center justify-center text-primary dark:text-primary-200 mb-4 ring-4 ring-accent-100 dark:ring-primary-800">
                                        <User size={40} />
                                    </div>
                                )}
                                <h3 className="font-display text-xl font-bold text-ink dark:text-ink-dark mb-1">{member.first_name} {member.last_name}</h3>
                                <div className="text-secondary dark:text-secondary-300 text-sm font-semibold mb-2">{member.institution || 'Pesquisador'}</div>
                                <p className="text-ink-muted dark:text-ink-dark-muted text-xs mb-4 flex-grow line-clamp-3 overflow-hidden text-ellipsis px-2 max-w-full">
                                    {member.bio || 'Sem resumo biográfico cadastrado.'}
                                </p>
                                {member.lattes_link ? (
                                    <a
                                        href={member.lattes_link.startsWith('http') ? member.lattes_link : `http://${member.lattes_link}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-bold text-primary dark:text-primary-300 hover:text-accent-700 dark:hover:text-accent-300 mt-auto transition"
                                    >
                                        Currículo Lattes <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                    </a>
                                ) : (
                                    <span className="text-ink-muted dark:text-ink-dark-muted text-xs mt-auto">Lattes indisponível</span>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full text-center text-ink-muted dark:text-ink-dark-muted py-8">
                            Nenhum pesquisador em destaque no momento.
                        </div>
                    )}
                </div>
            </section>

            {/* Municípios */}
            <section className="py-24 px-6 lg:px-20 bg-surface-muted dark:bg-surface-dark-muted" id="municipios">
                <SectionHeading
                    eyebrow="Municípios"
                    title="Municípios Monitorados"
                    subtitle="Acompanhamos dados e indicadores turísticos em 11 municípios da Quarta Colônia e Centro do Rio Grande do Sul"
                />

                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cities.map((city) => (
                        <Link
                            href={route('municipio', { public_id: city.public_id })}
                            key={city.public_id}
                            className="group bg-surface dark:bg-surface-dark-raised rounded-2xl p-6 border border-primary-100 dark:border-primary-900 shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-accent-200 dark:hover:border-accent-800 transition duration-300 flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            <div>
                                <h3 className="font-display text-2xl font-bold mb-2 text-primary dark:text-ink-dark group-hover:text-accent-700 dark:group-hover:text-accent-300 transition duration-200">{city.name}</h3>
                                <div className="flex items-center text-ink-muted dark:text-ink-dark-muted text-sm font-medium">
                                    <MapPin className="w-4 h-4 mr-1 text-accent" aria-hidden="true" />
                                    <span>{city.region}</span>
                                </div>
                            </div>
                            <div className="flex-shrink-0 ml-4">
                                <Silhouette name={city.name} />
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Indicadores */}
            <section className="py-24 px-6 lg:px-20 bg-surface dark:bg-surface-dark" id="indicadores">
                <SectionHeading
                    eyebrow="Indicadores"
                    title="Indicadores Principais"
                    subtitle="Dados e métricas que refletem a dinâmica do turismo na região"
                />

                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {indicators.map((ind, idx) => (
                        <div key={idx} className="relative overflow-hidden bg-surface-muted dark:bg-surface-dark-muted rounded-2xl p-6 border border-primary-100 dark:border-primary-900 shadow-sm">
                            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-accent"></div>
                            <div className="w-11 h-11 bg-accent-50 dark:bg-primary-900 rounded-xl flex items-center justify-center mb-4">
                                <ind.icon className="w-5 h-5 text-accent-700 dark:text-accent" />
                            </div>
                            <div className="text-ink-muted dark:text-ink-dark-muted text-sm font-medium mb-1">{ind.title}</div>
                            <div className="font-display text-4xl font-bold text-primary dark:text-ink-dark">{(ind.value ?? 0).toLocaleString('pt-BR')}</div>
                        </div>
                    ))}
                </div>

                <div className="max-w-7xl mx-auto bg-primary dark:bg-primary-900 rounded-2xl p-8 md:p-10 shadow-sm">
                    <h3 className="font-display text-2xl font-bold text-white mb-4">Por que precisamos de observatórios?</h3>
                    <p className="text-primary-50 leading-relaxed">
                        Os observatórios de turismo são essenciais pois fornecem dados e análises que ajudam na tomada de decisões estratégicas para o desenvolvimento sustentável do setor, não só para os gestores municipais, mas também para o terceiro setor. Eles permitem monitorar tendências, identificar oportunidades e desafios, e subsidiar políticas públicas baseadas em evidências.
                    </p>
                </div>
            </section>

            {/* Publicações */}
            <section className="py-24 px-6 lg:px-20 bg-surface-muted dark:bg-surface-dark-muted" id="publicacoes">
                <SectionHeading
                    eyebrow="Publicações"
                    title="Publicações e Pesquisas"
                    subtitle="Acesse nossos relatórios, boletins informativos e estudos sobre turismo na região"
                />

                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    {publications && publications.length > 0 ? (
                        publications.map((pub, idx) => (
                            <div key={pub.public_id || idx} className="bg-surface dark:bg-surface-dark-raised rounded-2xl p-6 border border-primary-100 dark:border-primary-900 shadow-sm flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2.5 bg-accent-50 dark:bg-primary-900 rounded-xl text-accent-700 dark:text-accent">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                </div>
                                <h3 className="font-display text-xl font-bold mb-3 line-clamp-2 text-primary dark:text-ink-dark">{pub.title}</h3>
                                <p className="text-ink-muted dark:text-ink-dark-muted text-sm mb-6 flex-grow">{pub.description}</p>

                                <div className="space-y-2 text-sm text-ink-muted dark:text-ink-dark-muted mb-6">
                                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /> {new Date(pub.created_at).toLocaleDateString('pt-BR')}</div>
                                </div>

                                {pub.file_path ? (
                                    <a href={`/storage/${pub.file_path}`} target="_blank" rel="noreferrer" className="w-full text-center py-2.5 border-2 border-primary text-primary dark:border-primary-300 dark:text-primary-300 hover:bg-primary hover:text-white dark:hover:bg-primary-300 dark:hover:text-primary-950 rounded-xl font-semibold transition duration-300">
                                        Ler Publicação
                                    </a>
                                ) : (
                                    <button disabled className="w-full text-center py-2.5 border-2 border-primary-100 dark:border-primary-900 text-ink-muted dark:text-ink-dark-muted rounded-xl font-semibold cursor-not-allowed">
                                        Sem Arquivo
                                    </button>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="col-span-3 text-center text-ink-muted dark:text-ink-dark-muted">Nenhuma publicação encontrada no momento.</div>
                    )}
                </div>

                {/* Newsletter */}
                <div className="relative overflow-hidden max-w-5xl mx-auto bg-surface dark:bg-surface-dark-raised rounded-3xl p-10 text-center shadow-sm border border-primary-100 dark:border-primary-900">
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-accent"></div>
                    <h3 className="font-display text-2xl md:text-3xl font-bold mb-2 text-primary dark:text-ink-dark">Quer receber nossas publicações?</h3>
                    <p className="text-ink-muted dark:text-ink-dark-muted mb-8">Inscreva-se em nossa newsletter para receber boletins informativos e relatórios em primeira mão</p>
                    <form onSubmit={submitNewsletter} className="flex flex-col sm:flex-row justify-center max-w-lg mx-auto gap-3">
                        <input
                            type="email"
                            name="email"
                            aria-label="Seu e-mail"
                            aria-invalid={!!newsletter.errors.email}
                            aria-describedby={newsletter.errors.email ? 'newsletter-email-error' : undefined}
                            placeholder="seu@email.com"
                            value={newsletter.data.email}
                            onChange={(e) => newsletter.setData('email', e.target.value)}
                            className="flex-grow px-4 py-3 rounded-xl border border-primary-200 bg-surface text-ink placeholder:text-ink-muted dark:border-primary-800 dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-ink-dark-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent"
                            required
                        />
                        <button
                            type="submit"
                            disabled={newsletter.processing}
                            className="px-6 py-3 bg-accent-600 hover:bg-accent-700 text-white rounded-xl font-semibold transition duration-300 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-dark-raised"
                        >
                            {newsletter.processing ? 'Enviando...' : 'Inscrever-se'}
                        </button>
                    </form>
                    {newsletter.errors.email && (
                        <p id="newsletter-email-error" role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{newsletter.errors.email}</p>
                    )}
                    {flash?.success && (
                        <p role="status" className="mt-3 text-sm font-medium text-green-700 dark:text-green-400">{flash.success}</p>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-primary-950 text-primary-200 py-16 px-6 lg:px-20 text-sm" id="contato">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
                    <div>
                        <div className="inline-flex bg-white dark:bg-white rounded-2xl p-3 mb-5 shadow-sm">
                            <img src={logo_caminhos} alt="Logo Caminhos do Sul" className="w-36 h-24 object-contain" />
                        </div>
                        <p className="max-w-xs leading-relaxed">
                            Sistema de informação e monitoramento da atividade turística na Quarta Colônia e Centro do Rio Grande do Sul.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-display text-white font-bold text-lg mb-6">Contato</h4>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Phone className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                                <div>
                                    <div className="text-primary-100 font-semibold">Telefone</div>
                                    <div>(55) 9.9924-6004</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Mail className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                                <div>
                                    <div className="text-primary-100 font-semibold">Email</div>
                                    <div>raquel.lunardi@iffarroupilha.edu.br</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Map className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                                <div>
                                    <div className="text-primary-100 font-semibold">Endereço</div>
                                    <div>Alameda Santiago do Chile, 195<br />Santa Maria, RS</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-display text-white font-bold text-lg mb-6">Redes Sociais</h4>
                        <div className="flex gap-3 mb-4">
                            <a href="#" aria-label="Facebook" className="w-10 h-10 bg-primary-900 rounded-xl flex items-center justify-center text-white hover:bg-accent-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href="#" aria-label="Instagram" className="w-10 h-10 bg-primary-900 rounded-xl flex items-center justify-center text-white hover:bg-accent-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="#" aria-label="YouTube" className="w-10 h-10 bg-primary-900 rounded-xl flex items-center justify-center text-white hover:bg-accent-600 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-950">
                                <Youtube className="w-5 h-5" />
                            </a>
                        </div>
                        <p>Acompanhe nossas atualizações e conteúdos sobre turismo na região.</p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto border-t border-primary-900 pt-8 mt-8 flex flex-wrap justify-center items-center gap-6 mb-6">
                    <span className="text-primary-100 font-bold tracking-widest text-xs border border-primary-800 px-3 py-1 rounded-lg select-none">UFSM</span>
                    <span className="text-primary-100 font-bold tracking-widest text-xs border border-primary-800 px-3 py-1 rounded-lg select-none">IFFar</span>
                    <span className="text-primary-100 font-bold tracking-widest text-xs border border-primary-800 px-3 py-1 rounded-lg select-none">FAPERGS</span>
                    <span className="text-primary-100 font-bold tracking-widest text-xs border border-primary-800 px-3 py-1 rounded-lg select-none">CNPq</span>
                    <span className="text-primary-100 font-bold tracking-widest text-xs border border-primary-800 px-3 py-1 rounded-lg select-none">CONDESUS</span>
                </div>

                <div className="max-w-7xl mx-auto border-t border-primary-900 pt-6 flex flex-col md:flex-row justify-between items-center text-xs">
                    <p>&copy; 2024 Observatório de Turismo Caminhos do Sul. Todos os direitos reservados.</p>
                    <div className="flex gap-4 mt-4 md:mt-0">
                        <Link href="#" className="hover:text-white transition">Privacidade</Link>
                        <Link href="#" className="hover:text-white transition">Termos</Link>
                        <Link href="#" className="hover:text-white transition">Cookies</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
