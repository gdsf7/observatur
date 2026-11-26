import AdminLayout from "@/Components/Admin/AdminLayout";
import EventForm from "@/Components/Admin/EventForm";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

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
            <PageHeader
                title="Editar Evento"
                back={{ href: route('AllEventsPage'), label: 'Voltar para Eventos' }}
            />

            <div className={`${card} p-6 md:p-8 max-w-2xl`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <EventForm data={data} setData={setData} errors={errors} cities={cities} />

                    <div className="pt-4 border-t border-primary-100 dark:border-primary-900 flex justify-end">
                        <SubmitButton processing={processing} processingLabel="Salvando...">
                            Salvar Alterações
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
