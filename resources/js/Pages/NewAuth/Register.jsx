import { useForm, Link } from "@inertiajs/react";
import AuthShell from "@/Components/Main/AuthShell";
import IconField from "@/Components/Main/IconField";
import { User, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function RegisterPage() {
    const { data, setData, post, errors, processing } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const registerSubmit = (e) => {
        e.preventDefault();
        post(route('registerSubmit'));
    }

    return (
        <AuthShell
            title="Criar Conta"
            subtitle="Junte-se ao Observatório de Turismo"
            footer={
                <>
                    Já possui uma conta?{' '}
                    <Link
                        href={route('login')}
                        className="font-semibold text-primary hover:text-accent-700 dark:text-primary-300 dark:hover:text-accent-300 rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        Entrar
                    </Link>
                </>
            }
        >
            <form onSubmit={registerSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-4">
                    <IconField
                        id="first_name"
                        label="Nome"
                        icon={User}
                        type="text"
                        value={data.first_name}
                        onChange={(e) => setData('first_name', e.target.value)}
                        placeholder="Nome"
                        autoComplete="given-name"
                        required
                        error={errors.first_name}
                    />
                    <IconField
                        id="last_name"
                        label="Sobrenome"
                        icon={User}
                        type="text"
                        value={data.last_name}
                        onChange={(e) => setData('last_name', e.target.value)}
                        placeholder="Sobrenome"
                        autoComplete="family-name"
                        required
                        error={errors.last_name}
                    />
                </div>

                <IconField
                    id="email"
                    label="E-mail"
                    icon={Mail}
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="seu@email.com"
                    autoComplete="email"
                    required
                    error={errors.email}
                />

                <IconField
                    id="password"
                    label="Senha"
                    icon={Lock}
                    type="password"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                    error={errors.password}
                />

                <IconField
                    id="password_confirmation"
                    label="Confirmar Senha"
                    icon={Lock}
                    type="password"
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                    error={errors.password_confirmation}
                />

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 mt-2 rounded-xl font-semibold bg-accent-600 hover:bg-accent-700 text-white shadow-md transition duration-200 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                    <span>Criar Conta</span>
                    {processing
                        ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        : <ArrowRight className="w-5 h-5" aria-hidden="true" />}
                </button>
            </form>
        </AuthShell>
    );
}
