import AdminLayout from "@/Components/Admin/AdminLayout";
import EventForm from "@/Components/Admin/EventForm";
import { Link, useForm } from "@inertiajs/react";

export default function EventEditPage({ event, cities }) {
    const { data, setData, post, processing, errors } = useForm({
        public_id: event.public_id,
        city_id: event.city_id || '',
        name: event.name || '',
        start_date: event.start_date || '',
        end_date: event.end_date || '',
        local: event.local || '',
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editEvent'));
    }

    return (
        <AdminLayout title="Editar Evento">
            <div className="flex items-center gap-4 mb-6">
                <Link href={route('AllEventsPage')} className="text-gray-500 hover:text-gray-700" title="Voltar">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </Link>
                <h1 className="text-3xl font-bold text-gray-800">Editar Evento</h1>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <EventForm data={data} setData={setData} errors={errors} cities={cities} />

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
