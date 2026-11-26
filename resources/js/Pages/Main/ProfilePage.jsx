import TopBar from "@/Components/Main/TopBar";
import { useForm, usePage } from "@inertiajs/react";
import { useState, useEffect } from "react";
import { 
    User, Mail, Shield, CheckCircle, Clock, 
    Building, Globe, FileText, Camera, Save, AlertCircle 
} from "lucide-react";

export default function ProfilePage({ user }) {
    const { flash } = usePage().props;
    const [photoPreview, setPhotoPreview] = useState(user.profile_photo_url);
    const [successMsg, setSuccessMsg] = useState(null);

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        profile_photo: null,
        institution: user.institution || "",
        lattes_link: user.lattes_link || "",
        bio: user.bio || "",
        show_on_homepage: !!user.show_on_homepage,
    });

    const handleRequestResearcher = (e) => {
        e.preventDefault();
        post(route('request-researcher'));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData("profile_photo", file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        post(route("profile.update"), {
            forceFormData: true,
            onSuccess: () => {
                setSuccessMsg("Perfil atualizado com sucesso!");
                setTimeout(() => setSuccessMsg(null), 5000);
            }
        });
    };

    return (
        <div className="min-h-screen bg-[#F6F5F0] text-gray-800 font-sans pb-20">
            <TopBar />

            <div className="max-w-4xl mx-auto pt-32 px-6">
                <h1 className="text-4xl font-extrabold text-[#9c4b2a] mb-8">Meu Perfil</h1>

                {/* Mensagens de Feedback */}
                {successMsg && (
                    <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg text-green-800 flex items-center gap-3">
                        <CheckCircle className="text-green-600" />
                        <span className="font-semibold">{successMsg}</span>
                    </div>
                )}
                {flash && flash.message && (
                    <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg text-blue-800 flex items-center gap-3">
                        <CheckCircle className="text-blue-600" />
                        <span className="font-semibold">{flash.message}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Coluna Esquerda: Status / Papel */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white shadow-sm rounded-xl border border-gray-200 p-6 text-center">
                            <div className="relative w-28 h-28 mx-auto mb-4 group">
                                {photoPreview ? (
                                    <img 
                                        src={photoPreview} 
                                        alt={`${user.first_name} ${user.last_name}`} 
                                        className="w-full h-full rounded-full object-cover border-4 border-gray-100" 
                                    />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border-4 border-gray-500/10">
                                        <User size={48} />
                                    </div>
                                )}
                                <label className="absolute bottom-0 right-0 bg-[#cf5c2a] hover:bg-[#b34d20] text-white p-2 rounded-full cursor-pointer shadow-md transition duration-200">
                                    <Camera size={16} />
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*" 
                                        onChange={handlePhotoChange} 
                                    />
                                </label>
                            </div>
                            
                            <h2 className="text-xl font-bold text-gray-800">{user.first_name} {user.last_name}</h2>
                            <p className="text-gray-550 text-sm mb-4">{user.email}</p>

                            <div className="border-t border-gray-100 pt-4 mt-4">
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                    user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                    user.role === 'manager' ? 'bg-orange-100 text-orange-700' :
                                    user.role === 'researcher' ? 'bg-green-100 text-green-700' :
                                    user.role === 'pending_researcher' ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-blue-100 text-blue-700'
                                }`}>
                                    {user.role === 'admin' ? 'Administrador' :
                                     user.role === 'manager' ? 'Gestor municipal' :
                                     user.role === 'researcher' ? 'Pesquisador' :
                                     user.role === 'pending_researcher' ? 'Pendente Aprovação' :
                                     'Usuário Comum'}
                                </span>
                            </div>
                        </div>

                        {/* Solicitação de Papel de Pesquisador */}
                        {user.role === 'user' && (
                            <div className="bg-[#fcf8f5] p-6 rounded-xl border border-[#f0dfd5] shadow-sm">
                                <h4 className="font-bold text-[#9c4b2a] mb-2">Área de Pesquisa</h4>
                                <p className="text-xs text-gray-650 mb-4 leading-relaxed">
                                    Deseja publicar seus artigos e trabalhos no Observatório de Turismo? Complete seu perfil ao lado (instituição, Lattes, bio) e clique no botão abaixo para análise da equipe.
                                </p>
                                <form onSubmit={handleRequestResearcher}>
                                    <button 
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-[#cf5c2a] hover:bg-[#b34d20] text-white py-2 rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50 text-sm"
                                    >
                                        {processing ? 'Enviando...' : 'Solicitar Perfil de Pesquisador'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {user.role === 'pending_researcher' && (
                            <div className="bg-yellow-50 p-5 rounded-xl border border-yellow-250 flex gap-3 shadow-sm">
                                <Clock className="text-yellow-600 shrink-0 mt-0.5" size={20} />
                                <div>
                                    <h4 className="font-bold text-yellow-800 text-sm mb-1">Análise Pendente</h4>
                                    <p className="text-xs text-yellow-700 leading-relaxed">
                                        Seu pedido está em avaliação pela equipe de curadoria do Observatório. Certifique-se de manter seus dados atualizados ao lado.
                                    </p>
                                </div>
                            </div>
                        )}

                        {user.role === 'researcher' && (
                            <div className="bg-green-50 p-5 rounded-xl border border-green-250 flex gap-3 shadow-sm">
                                <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                                <div>
                                    <h4 className="font-bold text-green-800 text-sm mb-1">Pesquisador Homologado</h4>
                                    <p className="text-xs text-green-700 leading-relaxed">
                                        Sua conta de pesquisador está ativa. Suas publicações e artigos associados a você serão destacados na plataforma.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Coluna Direita: Formulário de Edição */}
                    <div className="lg:col-span-2">
                        <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                            <form onSubmit={handleProfileSubmit} className="p-8 space-y-6">
                                <h3 className="text-lg font-bold text-gray-800 pb-2 border-b border-gray-155 flex items-center gap-2">
                                    <Shield size={20} className="text-[#cf5c2a]" />
                                    Editar Informações de Perfil
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome</label>
                                        <input 
                                            type="text" 
                                            value={data.first_name}
                                            onChange={e => setData('first_name', e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm"
                                        />
                                        {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Sobrenome</label>
                                        <input 
                                            type="text" 
                                            value={data.last_name}
                                            onChange={e => setData('last_name', e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm"
                                        />
                                        {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">E-mail</label>
                                    <input 
                                        type="email" 
                                        value={data.email}
                                        onChange={e => setData('email', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm"
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>

                                <div className="border-t border-gray-100 pt-6 space-y-4">
                                    <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                                        <Globe size={18} className="text-[#cf5c2a]" />
                                        Informações Acadêmicas e de Pesquisa
                                    </h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                                <Building size={14} className="text-gray-400" />
                                                Instituição
                                            </label>
                                            <input 
                                                type="text" 
                                                placeholder="Ex: IFFar, UFSM..."
                                                value={data.institution}
                                                onChange={e => setData('institution', e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm"
                                            />
                                            {errors.institution && <p className="text-red-500 text-xs mt-1">{errors.institution}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                                <Globe size={14} className="text-gray-400" />
                                                Currículo Lattes (URL)
                                            </label>
                                            <input 
                                                type="text" 
                                                placeholder="Ex: http://lattes.cnpq.br/..."
                                                value={data.lattes_link}
                                                onChange={e => setData('lattes_link', e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm"
                                            />
                                            {errors.lattes_link && <p className="text-red-500 text-xs mt-1">{errors.lattes_link}</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                                            <FileText size={14} className="text-gray-400" />
                                            Biografia / Resumo Profissional
                                        </label>
                                        <textarea 
                                            rows={4}
                                            placeholder="Descreva brevemente sua atuação em pesquisa e desenvolvimento regional..."
                                            value={data.bio}
                                            onChange={e => setData('bio', e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a] text-sm resize-none"
                                        />
                                        {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio}</p>}
                                    </div>

                                    {/* Configurações de exibição (Apenas Pesquisador e Admin) */}
                                    {(user.role === 'researcher' || user.role === 'admin') && (
                                        <div className="bg-orange-50/50 p-4 rounded-lg border border-orange-100 flex items-center justify-between">
                                            <div>
                                                <h5 className="font-bold text-gray-800 text-sm">Exibir meu perfil na página inicial</h5>
                                                <p className="text-xs text-gray-500">Seu perfil será apresentado na seção "Nossa Equipe" da página principal do Observatório.</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={data.show_on_homepage}
                                                    onChange={e => setData('show_on_homepage', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-250 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#cf5c2a]"></div>
                                            </label>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-gray-100 pt-6 flex justify-end">
                                    <button 
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#cf5c2a] hover:bg-[#b34d20] text-white px-6 py-2.5 rounded-lg font-medium transition duration-300 shadow-sm flex items-center gap-2 disabled:opacity-50 text-sm"
                                    >
                                        <Save size={16} />
                                        {processing ? 'Salvando...' : 'Salvar Alterações'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
