import { Head, useForm } from "@inertiajs/react";

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post("/login");
    };

    return (
        <>
            <Head title="Connexion" />

            <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
                <form
                    onSubmit={submit}
                    className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow"
                >
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">CoachTwirling</h1>
                        <p className="mt-2 text-gray-600">
                            Connecte-toi à ton compte
                        </p>
                    </div>

                    <div>
                        <label htmlFor="email" className="block font-medium">
                            Adresse e-mail
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            className="mt-1 w-full rounded-lg border p-3"
                            required
                        />
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="password" className="block font-medium">
                            Mot de passe
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) =>
                                setData("password", e.target.value)
                            }
                            className="mt-1 w-full rounded-lg border p-3"
                            required
                        />
                        {errors.password && (
                            <p className="mt-1 text-sm text-red-600">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) =>
                                setData("remember", e.target.checked)
                            }
                        />
                        <span>Se souvenir de moi</span>
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {processing ? "Connexion..." : "Se connecter"}
                    </button>
                </form>
            </main>
        </>
    );
}
