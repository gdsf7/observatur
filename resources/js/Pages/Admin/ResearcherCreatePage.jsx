import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, UserPlus } from "lucide-react";

export default function ResearcherCreatePage() {
    const { data, setData, post, processing, errors } = useForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("createResearcher"));
    };

    return (
        <AdminLayout title="Cadastrar Pesquisador">
            <div className="max-w-3xl mx-auto">
                <Link
                    href="/admin/research/all?tab=researchers"
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-[#cf5c2a] transition mb-6 font-medium"
                >
                    <ArrowLeft size={20} />
                    Voltar para Pesquisadores
                </Link>

                <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <UserPlus className="text-[#cf5c2a]" />
                    Cadastrar Novo Pesquisador
                </h1>
                <p className="text-gray-500 mb-8">
                    Cadastre um novo perfil acadêmico de pesquisador para atuar no observatório com permissão de escrita.
                </p>

                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Nome</label>
                            <input
                                type="text"
                                value={data.first_name}
                                onChange={(e) => setData("first_name", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                                placeholder="João"
                                required
                            />
                            {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Sobrenome</label>
                            <input
                                type="text"
                                value={data.last_name}
                                onChange={(e) => setData("last_name", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                                placeholder="Silva"
                                required
                            />
                            {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">E-mail</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            placeholder="pesquisador@observatur.com.br"
                            required
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Senha Provisória</label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData("password", e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            placeholder="Mínimo 8 caracteres"
                            required
                        />
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <Link
                            href="/admin/research/all?tab=researchers"
                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg transition font-medium disabled:opacity-50"
                        >
                            {processing ? "Cadastrando..." : "Cadastrar Pesquisador"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
