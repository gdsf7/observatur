import { useForm } from "@inertiajs/react";

export default function IbgeDataPage() {
    const {post} = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarIBGE'));
    }
    return (
        <div>
            <h1>IbgeDataPage</h1>
            <form onSubmit={handleSubmit}>
                <button type="submit">Sincronizar IBGE</button>
            </form>
        </div>
    );
}