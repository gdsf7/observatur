import Sidebar from "./Sidebar";
import { Head } from "@inertiajs/react";

export default function AdminLayout({ children, title }) {
    return (
        <div className="flex h-screen bg-gray-50">
            <Head title={`Admin | ${title}`} />
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-8">
                {children}
            </main>
        </div>
    );
}
