import AdminLayout from "@/Components/Admin/AdminLayout";
import EventForm from "@/Components/Admin/EventForm";
import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";

export default function EventCreatePage({ cities }) {
    const { data, setData, post, processing, errors } = useForm({
        city_id: '',
        name: '',
        start_date: '',
        end_date: '',
        local: '',
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('createEvent'));
    }

    return (
        <AdminLayout title="Novo Evento">
            <div className="flex items-center gap-4 mb-6">
                <Link href={route('AllEventsPage')} className="text-gray-500 hover:text-gray-700" title="Voltar">
                    <ArrowLeft size={24} />
                </Link>
                <h1 className="text-3xl font-bold text-gray-800">Novo Evento</h1>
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
                            {processing ? 'Salvando...' : 'Cadastrar Evento'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
