import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm, Link } from "@inertiajs/react";

export default function ResearchEditPage({ publication }) {
    const { data, setData, post, processing, errors } = useForm({
        id: publication.id,
        title: publication.title || '',
        description: publication.description || '',
        file: null,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editResearch'));
    }

    return (
        <AdminLayout title="Editar Pesquisa">
            <div className="flex items-center gap-4 mb-6">
                <Link href={route('AllResearchsPage')} className="text-gray-500 hover:text-gray-700">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </Link>
                <h1 className="text-3xl font-bold text-gray-800">Editar Pesquisa</h1>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Título da Pesquisa</label>
                        <input 
                            type="text" 
                            className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            required
                        />
                        {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                        <textarea 
                            className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                            rows="4"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            required
                        ></textarea>
                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Novo Arquivo (Opcional)</label>
                        <p className="text-xs text-gray-500 mb-2">Envie um novo arquivo caso queira substituir o PDF/Documento atual.</p>
                        <input 
                            type="file" 
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#cf5c2a]/10 file:text-[#cf5c2a] hover:file:bg-[#cf5c2a]/20"
                            onChange={e => setData('file', e.target.files[0])}
                        />
                        {errors.file && <p className="text-red-500 text-sm mt-1">{errors.file}</p>}
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Salvando...' : 'Salvar Alterações'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
