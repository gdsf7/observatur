import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, input, outlineButton } from "@/Components/Admin/adminStyles";
import { Link, useForm } from "@inertiajs/react";
import { UserPlus } from "lucide-react";

export default function ResearcherCreatePage() {
    const { data, setData, post, processing, errors } = useForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("createResearcher"));
    };

    return (
        <AdminLayout title="Cadastrar Pesquisador">
            <div className="max-w-3xl mx-auto">
                <PageHeader
                    title="Cadastrar Novo Pesquisador"
                    icon={UserPlus}
                    subtitle="Cadastre um novo perfil acadêmico de pesquisador para atuar no observatório com permissão de escrita."
                    back={{ href: '/admin/research/all?tab=researchers', label: 'Voltar para Pesquisadores' }}
                />

                <form onSubmit={handleSubmit} className={`${card} p-6 md:p-8 space-y-6`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="researcher-first-name" label="Nome" error={errors.first_name}>
                            <input
                                type="text"
                                value={data.first_name}
                                onChange={(e) => setData("first_name", e.target.value)}
                                className={input}
                                placeholder="João"
                                required
                            />
                        </Field>

                        <Field id="researcher-last-name" label="Sobrenome" error={errors.last_name}>
                            <input
                                type="text"
                                value={data.last_name}
                                onChange={(e) => setData("last_name", e.target.value)}
                                className={input}
                                placeholder="Silva"
                                required
                            />
                        </Field>
                    </div>

                    <Field id="researcher-email" label="E-mail" error={errors.email}>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className={input}
                            placeholder="pesquisador@observatur.com.br"
                            required
                        />
                    </Field>

                    <Field id="researcher-password" label="Senha Provisória" error={errors.password}>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData("password", e.target.value)}
                            className={input}
                            placeholder="Mínimo 8 caracteres"
                            required
                        />
                    </Field>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-primary-100 dark:border-primary-900">
                        <Link href="/admin/research/all?tab=researchers" className={outlineButton}>
                            Cancelar
                        </Link>
                        <SubmitButton processing={processing} processingLabel="Cadastrando...">
                            Cadastrar Pesquisador
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
