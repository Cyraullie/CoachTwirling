import { Head, Link, router, usePage } from "@inertiajs/react";

export default function AppLayout({ title, children }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const logout = () => {
        router.post("/logout");
    };

    return (
        <>
            <Head title={`${title} | CoachTwirling`} />

            <div className="min-h-screen bg-gray-100 text-gray-900">
                <header className="border-b border-gray-200 bg-white shadow-sm">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
                        <Link
                            href="/"
                            className="text-2xl font-bold text-gray-900"
                        >
                            CoachTwirling
                        </Link>

                        <nav className="flex flex-wrap items-center gap-4">
                            <Link
                                href="/"
                                className="text-sm font-medium hover:text-blue-600"
                            >
                                Accueil
                            </Link>
                            <Link
                                href="/athletes"
                                className="text-sm font-medium hover:text-blue-600"
                            >
                                Athlètes
                            </Link>
                            <Link
                                href="/music"
                                className="text-sm font-medium hover:text-blue-600"
                            >
                                Musiques
                            </Link>

                            {user?.is_admin && (
                                <Link
                                    href="/music/new"
                                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                                >
                                    Ajouter une musique
                                </Link>
                            )}

                            <span className="text-sm text-gray-500">
                                {user?.name}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
                            >
                                Déconnexion
                            </button>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
            </div>
        </>
    );
}
