import AdminLayout from "@/Components/Admin/AdminLayout";
import { Link } from "@inertiajs/react";

export default function AllResearchsPage() {
    return (
        <AdminLayout title="Pesquisas">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Pesquisas</h1>
                <Link 
                    href={route('ResearchPublishPage')}
                    className="px-5 py-2.5 bg-[#cf5c2a] hover:bg-[#b34d20] text-white rounded-lg font-medium transition duration-300 shadow-sm"
                >
                    Publicar Nova Pesquisa
                </Link>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 text-center text-gray-500 py-10">
                    <p>Nenhuma pesquisa cadastrada no momento.</p>
                </div>
            </div>
        </AdminLayout>
    );
}
