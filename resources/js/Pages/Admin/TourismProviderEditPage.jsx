import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm } from "@inertiajs/react";

export default function TourismProviderEditPage({ id }) {
    const { data, setData, post, processing, errors } = useForm({
        id: id,
        name: '',
        // Outros campos aqui...
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editTourismProvider'));
    }

    return (
        <AdminLayout title="Editar Provedor Turístico">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Editar Provedor Turístico</h1>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                        <input 
                            type="text" 
                            className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                        />
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end">
                        <button 
                            type="submit" 
                            disabled={processing}
                            className="px-6 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
