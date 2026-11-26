import AdminLayout from "@/Components/Admin/AdminLayout";
import EventForm from "@/Components/Admin/EventForm";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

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
            <PageHeader
                title="Novo Evento"
                back={{ href: route('AllEventsPage'), label: 'Voltar para Eventos' }}
            />

            <div className={`${card} p-6 md:p-8 max-w-2xl`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <EventForm data={data} setData={setData} errors={errors} cities={cities} />

                    <div className="pt-4 border-t border-primary-100 dark:border-primary-900 flex justify-end">
                        <SubmitButton processing={processing} processingLabel="Salvando...">
                            Cadastrar Evento
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
