import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, input, outlineButton } from "@/Components/Admin/adminStyles";
import { Link, useForm } from "@inertiajs/react";
import { UserPlus } from "lucide-react";

/**
 * Registers a city manager. `cities`: [{ public_id, name }] — the city the manager will run.
 */
export default function ManagerCreatePage({ cities = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        city_id: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("createManager"));
    };

    return (
        <AdminLayout title="Cadastrar Gestor">
            <div className="max-w-3xl mx-auto">
                <PageHeader
                    title="Cadastrar Novo Gestor"
                    icon={UserPlus}
                    subtitle="O gestor entra no painel e cuida dos pontos, prestadores e publicações do município escolhido."
                    back={{ href: route("AllManagersPage"), label: 'Voltar para Gestores' }}
                />

                <form onSubmit={handleSubmit} className={`${card} p-6 md:p-8 space-y-6`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="first_name" label="Nome" error={errors.first_name}>
                            <input
                                type="text"
                                value={data.first_name}
                                onChange={(e) => setData("first_name", e.target.value)}
                                className={input}
                                placeholder="Maria"
                                required
                            />
                        </Field>

                        <Field id="last_name" label="Sobrenome" error={errors.last_name}>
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

                    <Field id="city_id" label="Município" error={errors.city_id}>
                        <select
                            value={data.city_id}
                            onChange={(e) => setData("city_id", e.target.value)}
                            className={input}
                            required
                        >
                            <option value="">Selecione o município</option>
                            {cities.map((city) => (
                                <option key={city.public_id} value={city.public_id}>
                                    {city.name}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field id="email" label="E-mail" error={errors.email}>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className={input}
                            placeholder="gestor@observatur.com.br"
                            required
                        />
                    </Field>

                    <Field id="password" label="Senha Provisória" error={errors.password}>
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
                        <Link href={route("AllManagersPage")} className={outlineButton}>
                            Cancelar
                        </Link>
                        <SubmitButton processing={processing} processingLabel="Cadastrando...">
                            Cadastrar Gestor
                        </SubmitButton>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
