import Field from "./Field";
import { input } from "./adminStyles";

/**
 * The fields of the event form, shared by the create and edit pages.
 *
 * Props: `data`, `setData`, `errors` from Inertia's `useForm`; `cities` as `[{ public_id, name }]`.
 */
export default function EventForm({ data, setData, errors, cities }) {
    return (
        <>
            <Field id="event-name" label="Nome do Evento" error={errors.name}>
                <input
                    type="text"
                    className={input}
                    value={data.name}
                    onChange={e => setData('name', e.target.value)}
                    required
                />
            </Field>

            <Field id="event-city" label="Cidade" error={errors.city_id}>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field id="event-start" label="Data de início" error={errors.start_date}>
                    <input
                        type="date"
                        className={input}
                        value={data.start_date}
                        onChange={e => setData('start_date', e.target.value)}
                        required
                    />
                </Field>

                <Field id="event-end" label="Data de fim" error={errors.end_date}>
                    <input
                        type="date"
                        className={input}
                        value={data.end_date}
                        min={data.start_date || undefined}
                        onChange={e => setData('end_date', e.target.value)}
                        required
                    />
                </Field>
            </div>

            <Field id="event-local" label="Local" error={errors.local}>
                <input
                    type="text"
                    className={input}
                    value={data.local}
                    onChange={e => setData('local', e.target.value)}
                    required
                />
            </Field>
        </>
    );
}
