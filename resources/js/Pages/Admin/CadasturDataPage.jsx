import { useForm } from "@inertiajs/react";

export default function CadasturDataPage() {
    const {post} = useForm();

    function handleSubmit(e) {
        e.preventDefault();
        post(route('sincronizarCadastur'));
    }
    return (
        <div>
            <h1>CadasturDataPage</h1>
            <form onSubmit={handleSubmit}>
                <button type="submit">Sincronizar CADASTUR</button>
            </form>
        </div>
    );
}