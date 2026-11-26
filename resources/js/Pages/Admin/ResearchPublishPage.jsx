import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, fileInput, input, outlineButton } from "@/Components/Admin/adminStyles";
import { Link, useForm } from "@inertiajs/react";
import { BookOpen } from "lucide-react";

export default function ResearchPublishPage({ cities = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        city_id: '',
        file: null,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('ResearchPublishPost'));
    }

    return (
        <AdminLayout title="Publicar Pesquisa">
            <div className="max-w-3xl mx-auto">
                <PageHeader
                    title="Publicar Nova Pesquisa"
                    icon={BookOpen}
                    subtitle="Publique um novo relatório acadêmico ou artigo científico diretamente no observatório."
                    back={{ href: '/admin/research/all?tab=pesquisas', label: 'Voltar para Pesquisas' }}
                />

                <form onSubmit={handleSubmit} className={`${card} p-6 md:p-8 space-y-6`}>
                    <Field id="research-title" label="Título da Pesquisa" error={errors.title}>
                        <input
                            type="text"
                            className={input}
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            placeholder="Ex: Análise Econômica do Turismo Regional Censo 2026"
                            required
                        />
                    </Field>

                    <Field id="research-description" label="Descrição / Resumo" error={errors.description}>
                        <textarea
                            className={input}
                            rows="5"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            placeholder="Escreva um breve resumo dos objetivos e resultados..."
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

                    <Field id="research-file" label="Arquivo PDF da Pesquisa" error={errors.file}>
                        <input
                            type="file"
                            className={fileInput}
                            onChange={e => setData('file', e.target.files[0])}
                            accept=".pdf"
                            required
                        />
                    </Field>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-primary-100 dark:border-primary-900">
                        <Link href="/admin/research/all?tab=pesquisas" className={outlineButton}>
                            Cancelar
                        </Link>
                        <SubmitButton processing={processing} processingLabel="Publicando...">
                            Publicar Pesquisa
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
