import AdminLayout from "@/Components/Admin/AdminLayout";
import Field from "@/Components/Admin/Field";
import PageHeader from "@/Components/Admin/PageHeader";
import SubmitButton from "@/Components/Admin/SubmitButton";
import { card, checkbox, input } from "@/Components/Admin/adminStyles";
import { useForm } from "@inertiajs/react";

export default function SpotEditPage({ spot, cities }) {
    const { data, setData, post, processing, errors } = useForm({
        public_id: spot.public_id,
        city_id: spot.city_id || '',
        name: spot.name || '',
        type: spot.type || '',
        address: spot.address || '',
        lat: spot.lat || '',
        lng: spot.lng || '',
        show: spot.show !== undefined ? spot.show : true,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(route('editSpot'));
    }

    return (
        <AdminLayout title="Editar Ponto Turístico">
            <PageHeader
                title="Editar Ponto Turístico"
                back={{ href: route('AllSpotsPage'), label: 'Voltar para Pontos Turísticos' }}
            />

            <div className={`${card} p-6 md:p-8 max-w-2xl`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Field id="spot-name" label="Nome do Ponto" error={errors.name}>
                        <input
                            type="text"
                            className={input}
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                            required
                        />
                    </Field>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="spot-city" label="Cidade" error={errors.city_id}>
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

                        <Field id="spot-type" label="Tipo de Ponto" error={errors.type}>
                            <select
                                className={input}
                                value={data.type}
                                onChange={e => setData('type', e.target.value)}
                                required
                            >
                                <option value="">Selecione o tipo</option>
                                <option value="Monumento">Monumento</option>
                                <option value="Parque">Parque</option>
                                <option value="Museu">Museu</option>
                                <option value="Igreja/Templo">Igreja/Templo</option>
                                <option value="Geossítio">Geossítio</option>
                                <option value="Outros">Outros</option>
                            </select>
                        </Field>
                    </div>

                    <Field id="spot-address" label="Endereço" error={errors.address}>
                        <input
                            type="text"
                            className={input}
                            value={data.address}
                            onChange={e => setData('address', e.target.value)}
                            required
                        />
                    </Field>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Field id="spot-lat" label="Latitude" error={errors.lat}>
                            <input
                                type="text"
                                className={input}
                                value={data.lat}
                                onChange={e => setData('lat', e.target.value)}
                                placeholder="-29.715"
                                required
                            />
                        </Field>

                        <Field id="spot-lng" label="Longitude" error={errors.lng}>
                            <input
                                type="text"
                                className={input}
                                value={data.lng}
                                onChange={e => setData('lng', e.target.value)}
                                placeholder="-53.715"
                                required
                            />
                        </Field>
                    </div>

                    <div className="pt-4 border-t border-primary-100 dark:border-primary-900">
                        <Field id="show-map-toggle" label="Mostrar no Mapa Público (Se desativado, o endereço e a localização serão ocultos)" inline>
                            <input
                                type="checkbox"
                                className={checkbox}
                                checked={data.show}
                                onChange={e => setData('show', e.target.checked)}
                            />
                        </Field>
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
