import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm, Link } from "@inertiajs/react";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function ResearchEditPage({ publication, cities = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        public_id: publication.public_id,
        title: publication.title || '',
        description: publication.description || '',
        city_id: publication.city_id || '',
        file: null,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editResearch'));
    }

    return (
        <AdminLayout title="Editar Pesquisa">
            <div className="max-w-3xl mx-auto">
                <Link 
                    href="/admin/research/all?tab=pesquisas" 
                    className="inline-flex items-center gap-2 text-gray-500 hover:text-[#cf5c2a] transition mb-6 font-medium"
                >
                    <ArrowLeft size={20} />
                    Voltar para Pesquisas
                </Link>

                <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <BookOpen className="text-[#cf5c2a]" />
                    Editar Pesquisa
                </h1>
                <p className="text-gray-500 mb-8">
                    Edite as informações da publicação selecionada. Se desejar, faça o upload de um novo arquivo PDF para substituir o atual.
                </p>
                
                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Título da Pesquisa</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            required
                        />
                        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Descrição / Resumo</label>
                        <textarea 
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            rows="5"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            required
                        ></textarea>
                        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                    </div>

                    <div>
                        <label htmlFor="city_id" className="block text-sm font-semibold text-gray-700 mb-2">Município</label>
                        <select
                            id="city_id"
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-250 focus:outline-none focus:ring-2 focus:ring-[#cf5c2a]"
                            value={data.city_id}
                            onChange={e => setData('city_id', e.target.value)}
                        >
                            <option value="">Selecione a cidade</option>
                            {cities.map(city => (
                                <option key={city.public_id} value={city.public_id}>{city.name}</option>
                            ))}
                        </select>
                        {errors.city_id && <p className="text-red-500 text-xs mt-1">{errors.city_id}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Novo Arquivo PDF (Opcional)</label>
                        <p className="text-xs text-gray-500 mb-2">Envie um novo arquivo caso queira substituir o PDF/Documento atual.</p>
                        <input 
                            type="file" 
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#cf5c2a]/10 file:text-[#cf5c2a] hover:file:bg-[#cf5c2a]/20"
                            onChange={e => setData('file', e.target.files[0])}
                            accept=".pdf"
                        />
                        {errors.file && <p className="text-red-500 text-xs mt-1">{errors.file}</p>}
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
                        <Link
                            href="/admin/research/all?tab=pesquisas"
                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                        >
                            Cancelar
                        </Link>
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg transition font-medium disabled:opacity-50"
                        >
                            {processing ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
