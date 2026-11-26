import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, UserPlus } from "lucide-react";

/**
 * Registers a city manager. `cities`: [{ public_id, name }] — the city the manager will run.
 */
export default function ManagerCreatePage({ cities = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        city_id: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("createManager"));
    };

    return (
        <AdminLayout title="Cadastrar Gestor">
            <div className="max-w-3xl mx-auto">
                <Link
                    href={route("AllManagersPage")}
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-[#cf5c2a] transition mb-6 font-medium"
                >
                    <ArrowLeft size={20} />
                    Voltar para Gestores
                </Link>

                <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <UserPlus className="text-[#cf5c2a]" />
                    Cadastrar Novo Gestor
                </h1>
                <p className="text-gray-500 mb-8">
                    O gestor entra no painel e cuida dos pontos, prestadores e publicações do município escolhido.
                </p>

                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="first_name" className="block text-sm font-semibold text-gray-700 mb-2">Nome</label>
                            <input
                                id="first_name"
                                type="text"
                                value={data.first_name}
                                onChange={(e) => setData("first_name", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                                placeholder="Maria"
                                required
                            />
                            {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                        </div>

                        <div>
                            <label htmlFor="last_name" className="block text-sm font-semibold text-gray-700 mb-2">Sobrenome</label>
                            <input
                                id="last_name"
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
                        <label htmlFor="city_id" className="block text-sm font-semibold text-gray-700 mb-2">Município</label>
                        <select
                            id="city_id"
                            value={data.city_id}
                            onChange={(e) => setData("city_id", e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            required
                        >
                            <option value="">Selecione o município</option>
                            {cities.map((city) => (
                                <option key={city.public_id} value={city.public_id}>
                                    {city.name}
                                </option>
                            ))}
                        </select>
                        {errors.city_id && <p className="text-red-500 text-xs mt-1">{errors.city_id}</p>}
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">E-mail</label>
                        <input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            placeholder="gestor@observatur.com.br"
                            required
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">Senha Provisória</label>
                        <input
                            id="password"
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
                            href={route("AllManagersPage")}
                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg transition font-medium disabled:opacity-50"
                        >
                            {processing ? "Cadastrando..." : "Cadastrar Gestor"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
