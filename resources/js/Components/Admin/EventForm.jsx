/**
 * The fields of the event form, shared by the create and edit pages.
 *
 * Props: `data`, `setData`, `errors` from Inertia's `useForm`; `cities` as `[{ public_id, name }]`.
 */
export default function EventForm({ data, setData, errors, cities }) {
    const inputClass = "w-full border-gray-300 focus:border-[#cf5c2a] focus:ring-[#cf5c2a] rounded-lg shadow-sm";

    return (
        <>
            <div>
                <label htmlFor="event-name" className="block text-sm font-medium text-gray-700 mb-1">Nome do Evento</label>
                <input
                    id="event-name"
                    type="text"
                    className={inputClass}
                    value={data.name}
                    onChange={e => setData('name', e.target.value)}
                    required
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
                <label htmlFor="event-city" className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                <select
                    id="event-city"
                    className={inputClass}
                    value={data.city_id}
                    onChange={e => setData('city_id', e.target.value)}
                    required
                >
                    <option value="">Selecione a cidade</option>
                    {cities.map(city => (
                        <option key={city.public_id} value={city.public_id}>{city.name}</option>
                    ))}
                </select>
                {errors.city_id && <p className="text-red-500 text-sm mt-1">{errors.city_id}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="event-start" className="block text-sm font-medium text-gray-700 mb-1">Data de início</label>
                    <input
                        id="event-start"
                        type="date"
                        className={inputClass}
                        value={data.start_date}
                        onChange={e => setData('start_date', e.target.value)}
                        required
                    />
                    {errors.start_date && <p className="text-red-500 text-sm mt-1">{errors.start_date}</p>}
                </div>

                <div>
                    <label htmlFor="event-end" className="block text-sm font-medium text-gray-700 mb-1">Data de fim</label>
                    <input
                        id="event-end"
                        type="date"
                        className={inputClass}
                        value={data.end_date}
                        min={data.start_date || undefined}
                        onChange={e => setData('end_date', e.target.value)}
                        required
                    />
                    {errors.end_date && <p className="text-red-500 text-sm mt-1">{errors.end_date}</p>}
                </div>
            </div>

            <div>
                <label htmlFor="event-local" className="block text-sm font-medium text-gray-700 mb-1">Local</label>
                <input
                    id="event-local"
                    type="text"
                    className={inputClass}
                    value={data.local}
                    onChange={e => setData('local', e.target.value)}
                    required
                />
                {errors.local && <p className="text-red-500 text-sm mt-1">{errors.local}</p>}
            </div>
        </>
    );
}
