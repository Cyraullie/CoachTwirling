import { router, Head } from "@inertiajs/react";

export default function Home() {
    const logout = () => {
        router.post("/logout");
    };

    return (
        <>
            <Head title="Accueil" />

            <main className="min-h-screen bg-gray-100 p-8">
                <header className="mx-auto flex max-w-5xl items-center justify-between">
                    <h1 className="text-3xl font-bold">CoachTwirling</h1>

                    <button
                        onClick={logout}
                        className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                    >
                        Déconnexion
                    </button>
                </header>

                <section className="mx-auto mt-12 max-w-5xl">
                    <p className="text-gray-600">
                        Laravel 13 + React + Inertia fonctionnent !
                    </p>
                </section>
            </main>
        </>
    );
}
