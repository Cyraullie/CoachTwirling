import { Link } from "@inertiajs/react";
import AppLayout from "../Layouts/AppLayout";

export default function Home() {
    return (
        <AppLayout title="Accueil">
            <section className="rounded-2xl bg-white p-8 shadow-sm">
                <h1 className="text-3xl font-bold">
                    Bienvenue sur CoachTwirling
                </h1>

                <p className="mt-3 text-gray-600">
                    Retrouvez les musiques et les outils nécessaires à vos
                    entraînements.
                </p>

                <Link
                    href="/music"
                    className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    Écouter les musiques
                </Link>
            </section>
        </AppLayout>
    );
}
