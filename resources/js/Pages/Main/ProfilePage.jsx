import TopBar from "@/Components/Main/TopBar";
import { useForm, usePage } from "@inertiajs/react";
import { User, Mail, Shield, CheckCircle, Clock } from "lucide-react";

export default function ProfilePage({ user }) {
    const { post, processing } = useForm();

    const handleRequestResearcher = (e) => {
        e.preventDefault();
        post(route('request-researcher'));
    };

    return (
        <div className="min-h-screen bg-[#F6F5F0] text-gray-800 font-sans">
            <TopBar />

            <div className="max-w-4xl mx-auto pt-32 pb-20 px-6">
                <h1 className="text-4xl font-extrabold text-[#9c4b2a] mb-8">Meu Perfil</h1>

                <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                    <div className="p-8">
                        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100">
                            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                                <User size={40} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{user.first_name} {user.last_name}</h2>
                                <p className="text-gray-500 flex items-center gap-2 mt-1">
                                    <Mail size={16} />
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Shield size={20} className="text-[#cf5c2a]" />
                                    Acesso e Permissões
                                </h3>
                                
                                <div className="bg-gray-50 p-6 rounded-lg border border-gray-100">
                                    <p className="font-semibold text-gray-700 mb-1">Seu Papel Atual</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                            user.role === 'Admin' ? 'bg-purple-100 text-purple-700' :
                                            user.role === 'researcher' ? 'bg-green-100 text-green-700' :
                                            user.role === 'pending_researcher' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {user.role === 'Admin' ? 'Administrador' :
                                             user.role === 'researcher' ? 'Pesquisador' :
                                             user.role === 'pending_researcher' ? 'Pesquisador (Em Análise)' :
                                             'Usuário Padrão'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-3">
                                        {user.role === 'Admin' && 'Você tem acesso total ao painel do Observatório.'}
                                        {user.role === 'researcher' && 'Você tem permissão para publicar pesquisas e acessar áreas restritas do Observatório.'}
                                        {user.role === 'user' && 'Você possui uma conta padrão. Se você é um pesquisador e deseja contribuir, pode solicitar o acesso especial abaixo.'}
                                        {user.role === 'pending_researcher' && 'Sua solicitação está sendo revisada por um administrador.'}
                                    </p>
                                </div>
                            </div>

                            {user.role === 'user' && (
                                <div className="bg-[#fcf8f5] p-6 rounded-lg border border-[#f0dfd5]">
                                    <h4 className="font-bold text-[#9c4b2a] mb-2">Área de Pesquisa</h4>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Deseja publicar seus artigos e trabalhos no Observatório de Turismo? Solicite o perfil de pesquisador para que nossa equipe avalie seu acesso.
                                    </p>
                                    <form onSubmit={handleRequestResearcher}>
                                        <button 
                                            type="submit"
                                            disabled={processing}
                                            className="bg-[#cf5c2a] hover:bg-[#b34d20] text-white px-6 py-2.5 rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                                        >
                                            {processing ? 'Enviando...' : 'Solicitar Perfil de Pesquisador'}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {user.role === 'pending_researcher' && (
                                <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200 flex items-start gap-4">
                                    <Clock className="text-yellow-600 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-yellow-800 mb-1">Solicitação em Análise</h4>
                                        <p className="text-sm text-yellow-700">
                                            Sua solicitação para se tornar pesquisador está em avaliação pela equipe de curadoria.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {user.role === 'researcher' && (
                                <div className="bg-green-50 p-6 rounded-lg border border-green-200 flex items-start gap-4">
                                    <CheckCircle className="text-green-600 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-green-800 mb-1">Perfil Aprovado</h4>
                                        <p className="text-sm text-green-700">
                                            Você já está registrado como pesquisador no sistema. Em breve você terá acesso ao envio de publicações pelo seu painel de controle.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
