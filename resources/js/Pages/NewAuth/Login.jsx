import { useForm, Link } from "@inertiajs/react";
import AuthShell from "@/Components/Main/AuthShell";
import IconField from "@/Components/Main/IconField";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

const linkClass =
    "font-semibold text-primary hover:text-accent-700 dark:text-primary-300 dark:hover:text-accent-300 rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function LoginPage() {
    const { data, setData, post, errors, processing } = useForm({
        email: '',
        password: '',
    });

    const LoginSubmit = (e) => {
        e.preventDefault();
        post(route('loginSubmit'));
    }

    return (
        <AuthShell
            title="Bem-vindo de volta"
            subtitle="Acesse o painel do Observatório"
            footer={
                <>
                    Não possui uma conta?{' '}
                    <Link href={route('register')} className={linkClass}>
                        Cadastrar
                    </Link>
                </>
            }
        >
            <form onSubmit={LoginSubmit} className="space-y-5">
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

                <div>
                    <IconField
                        id="password"
                        label="Senha"
                        icon={Lock}
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        required
                        error={errors.password}
                    />
                    <div className="flex justify-end mt-2">
                        <Link href="#" className={`text-sm ${linkClass}`}>Esqueceu a senha?</Link>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl font-semibold bg-accent-600 hover:bg-accent-700 text-white shadow-md transition duration-200 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                    <span>Entrar</span>
                    {processing
                        ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        : <ArrowRight className="w-5 h-5" aria-hidden="true" />}
                </button>
            </form>
        </AuthShell>
    );
}
