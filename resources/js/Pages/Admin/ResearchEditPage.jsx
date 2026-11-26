import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, fileInput, input, outlineButton } from "@/Components/Admin/adminStyles";
import { useForm, Link } from "@inertiajs/react";
import { BookOpen } from "lucide-react";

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
                <PageHeader
                    title="Editar Pesquisa"
                    icon={BookOpen}
                    subtitle="Edite as informações da publicação selecionada. Se desejar, faça o upload de um novo arquivo PDF para substituir o atual."
                    back={{ href: '/admin/research/all?tab=pesquisas', label: 'Voltar para Pesquisas' }}
                />

                <form onSubmit={handleSubmit} className={`${card} p-6 md:p-8 space-y-6`}>
                    <Field id="research-title" label="Título da Pesquisa" error={errors.title}>
                        <input
                            type="text"
                            className={input}
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            required
                        />
                    </Field>

                    <Field id="research-description" label="Descrição / Resumo" error={errors.description}>
                        <textarea
                            className={input}
                            rows="5"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            required
                        ></textarea>
                    </Field>

                    <Field id="city_id" label="Município" error={errors.city_id}>
                        <select
                            className={input}
                            value={data.city_id}
                            onChange={e => setData('city_id', e.target.value)}
                        >
                            <option value="">Selecione a cidade</option>
                            {cities.map(city => (
                                <option key={city.public_id} value={city.public_id}>{city.name}</option>
                            ))}
                        </select>
                    </Field>

                    <Field
                        id="research-file"
                        label="Novo Arquivo PDF (Opcional)"
                        hint="Envie um novo arquivo caso queira substituir o PDF/Documento atual."
                        error={errors.file}
                    >
                        <input
                            type="file"
                            className={fileInput}
                            onChange={e => setData('file', e.target.files[0])}
                            accept=".pdf"
                        />
                    </Field>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-primary-100 dark:border-primary-900">
                        <Link href="/admin/research/all?tab=pesquisas" className={outlineButton}>
                            Cancelar
                        </Link>
                        <SubmitButton processing={processing} processingLabel="Salvando...">
                            Salvar Alterações
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
