import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm } from "@inertiajs/react";

export default function ResearchPublishPage() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        file: null,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('ResearchPublishPost'));
    }

    return (
        <AdminLayout title="Publicar Pesquisa">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Publicar Nova Pesquisa</h1>
            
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
                        <label className="block text-sm font-medium text-gray-700 mb-1">Arquivo</label>
                        <input 
                            type="file" 
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#cf5c2a]/10 file:text-[#cf5c2a] hover:file:bg-[#cf5c2a]/20"
                            onChange={e => setData('file', e.target.files[0])}
                            required
                        />
                        {errors.file && <p className="text-red-500 text-sm mt-1">{errors.file}</p>}
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Publicando...' : 'Publicar'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
