import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

export default function Index() {
    const [groupElements, setGroupElements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        axios
            .get("/api/group_elements")
            .then((response) => setGroupElements(response.data))
            .catch(() => setError("Impossible de charger le catalogue."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <AppLayout title="Catalogue">
            <div className="mx-auto max-w-5xl p-6">
                <h1 className="mb-6 text-2xl font-bold">Catalogue</h1>

                {loading && <p>Chargement...</p>}
                {error && <p className="text-red-600">{error}</p>}

                <div className="grid gap-4 sm:grid-cols-2">
                    {groupElements.map((group) => (
                        <Link
                            key={group.id}
                            href={`/catalogue/${group.id}`}
                            className="rounded-lg bg-white p-6 shadow transition hover:shadow-md"
                        >
                            <h2 className="text-lg font-semibold">
                                {group.name}
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Consulter les niveaux
                            </p>
                        </Link>
                    ))}
                </div>

                {!loading && !error && groupElements.length === 0 && (
                    <p className="text-gray-500">
                        Aucune famille dans le catalogue.
                    </p>
                )}
            </div>
        </AppLayout>
    );
}
