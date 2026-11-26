import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, checkbox, input } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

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
            <PageHeader
                title="Editar Provedor Turístico"
                back={{ href: route('AllTourismProvidersPage'), label: 'Voltar para Provedores Turísticos' }}
            />

            <div className={`${card} p-6 md:p-8 max-w-2xl`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Field id="provider-name" label="Nome do Estabelecimento" error={errors.name}>
                        <input
                            type="text"
                            className={input}
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                            required
                        />
                    </Field>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="provider-city" label="Cidade" error={errors.city_id}>
                            <select
                                className={input}
                                value={data.city_id}
                                onChange={e => setData('city_id', e.target.value)}
                                required
                            >
                                <option value="">Selecione a cidade</option>
                                {cities.map(city => (
                                    <option key={city.public_id} value={city.public_id}>{city.name}</option>
                                ))}
                            </select>
                        </Field>

                        <Field id="provider-type" label="Tipo" error={errors.type}>
                            <select
                                className={input}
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
                        </Field>
                    </div>

                    <Field id="provider-address" label="Endereço" error={errors.address}>
                        <input
                            type="text"
                            className={input}
                            value={data.address}
                            onChange={e => setData('address', e.target.value)}
                            required
                        />
                    </Field>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="provider-lat" label="Latitude (Opcional)" error={errors.lat}>
                            <input
                                type="text"
                                className={input}
                                value={data.lat}
                                onChange={e => setData('lat', e.target.value)}
                                placeholder="-29.715"
                            />
                        </Field>

                        <Field id="provider-lng" label="Longitude (Opcional)" error={errors.lng}>
                            <input
                                type="text"
                                className={input}
                                value={data.lng}
                                onChange={e => setData('lng', e.target.value)}
                                placeholder="-53.715"
                            />
                        </Field>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-t border-primary-100 dark:border-primary-900 pt-4">
                        <Field id="provider-cnpj" label="CNPJ (Opcional)" error={errors.cnpj}>
                            <input
                                type="text"
                                className={input}
                                value={data.cnpj}
                                onChange={e => setData('cnpj', e.target.value)}
                            />
                        </Field>

                        <div className="md:mt-6">
                            <Field id="show-map-toggle" label="Mostrar no Mapa Público" inline>
                                <input
                                    type="checkbox"
                                    className={checkbox}
                                    checked={data.show}
                                    onChange={e => setData('show', e.target.checked)}
                                />
                            </Field>
                        </div>
                    </div>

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
