import AdminLayout from "@/Components/Admin/AdminLayout";
import { useForm } from "@inertiajs/react";
import { Link } from "@inertiajs/react";

export default function TourismProviderEditPage({ operator, cities }) {
    const { data, setData, post, processing, errors } = useForm({
        public_id: operator.public_id,
        city_id: operator.city_id || '',
        name: operator.name || '',
        address: operator.address || '',
        type: operator.type || '',
        cnpj: operator.cnpj || '',
        lat: operator.lat || '',
        lng: operator.lng || '',
        show: operator.show !== undefined ? operator.show : true,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editTourismProvider'));
    }

    return (
        <AdminLayout title="Editar Provedor Turístico">
            <div className="flex items-center gap-4 mb-6">
                <Link href={route('AllTourismProvidersPage')} className="text-gray-500 hover:text-gray-700">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </Link>
                <h1 className="text-3xl font-bold text-gray-800">Editar Provedor Turístico</h1>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Estabelecimento</label>
                        <input 
                            type="text" 
                            className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                            required
                        />
                        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                            <select 
                                className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                                value={data.city_id}
                                onChange={e => setData('city_id', e.target.value)}
                                required
                            >
                                <option value="">Selecione a cidade</option>
                                {cities.map(city => (
                                    <option key={city.public_id} value={city.public_id}>{city.name}</option>
                                ))}
                            </select>
                            {errors.city_id && <p className="text-red-500 text-sm mt-1">{errors.city_id}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                            <select 
                                className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                                value={data.type}
                                onChange={e => setData('type', e.target.value)}
                                required
                            >
                                <option value="">Selecione o tipo</option>
                                <option value="Hospedagem">Hospedagem</option>
                                <option value="Alimentação">Alimentação</option>
                                <option value="Agência de Turismo">Agência de Turismo</option>
                                <option value="Transporte Turístico">Transporte Turístico</option>
                                <option value="Guia de Turismo">Guia de Turismo</option>
                                <option value="Outros">Outros</option>
                            </select>
                            {errors.type && <p className="text-red-500 text-sm mt-1">{errors.type}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                        <input 
                            type="text" 
                            className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                            value={data.address}
                            onChange={e => setData('address', e.target.value)}
                            required
                        />
                        {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Latitude (Opcional)</label>
                            <input 
                                type="text" 
                                className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                                value={data.lat}
                                onChange={e => setData('lat', e.target.value)}
                                placeholder="-29.715"
                            />
                            {errors.lat && <p className="text-red-500 text-sm mt-1">{errors.lat}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Longitude (Opcional)</label>
                            <input 
                                type="text" 
                                className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                                value={data.lng}
                                onChange={e => setData('lng', e.target.value)}
                                placeholder="-53.715"
                            />
                            {errors.lng && <p className="text-red-500 text-sm mt-1">{errors.lng}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-t border-gray-100 pt-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ (Opcional)</label>
                            <input 
                                type="text" 
                                className="w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm"
                                value={data.cnpj}
                                onChange={e => setData('cnpj', e.target.value)}
                            />
                            {errors.cnpj && <p className="text-red-500 text-sm mt-1">{errors.cnpj}</p>}
                        </div>

                        <div className="flex items-center mt-6">
                            <input 
                                id="show-map-toggle"
                                type="checkbox" 
                                className="w-5 h-5 text-[#cf5c2a] border-gray-300 rounded focus:ring-[#cf5c2a]"
                                checked={data.show}
                                onChange={e => setData('show', e.target.checked)}
                            />
                            <label htmlFor="show-map-toggle" className="ml-2 block text-sm font-medium text-gray-700">
                                Mostrar no Mapa Público
                            </label>
                        </div>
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
