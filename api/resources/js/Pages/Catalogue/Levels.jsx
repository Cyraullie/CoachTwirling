import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

export default function Levels({ groupElementId }) {
    const [groupName, setGroupName] = useState("");
    const [levels, setLevels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            axios.get(`/api/group_elements/${groupElementId}`),
            axios.get(`/api/group_elements/${groupElementId}/levels`),
        ])
            .then(([groupResponse, levelsResponse]) => {
                setGroupName(groupResponse.data);
                setLevels(levelsResponse.data);
            })
            .catch(() => setError("Impossible de charger les niveaux."))
            .finally(() => setLoading(false));
    }, [groupElementId]);

    return (
        <AppLayout title="Niveaux">
            <div className="mx-auto max-w-5xl p-6">
                <Link
                    href="/catalogue"
                    className="text-sm text-blue-600 hover:underline"
                >
                    ← Retour au catalogue
                </Link>

                <h1 className="my-6 text-2xl font-bold">
                    {groupName || "Niveaux"}
                </h1>

                {loading && <p>Chargement...</p>}
                {error && <p className="text-red-600">{error}</p>}

                <div className="grid gap-4 sm:grid-cols-2">
                    {levels.map((level) => (
                        <Link
                            key={level.id}
                            href={`/catalogue/${groupElementId}/niveau/${level.id}`}
                            className="rounded-lg bg-white p-6 shadow transition hover:shadow-md"
                        >
                            <h2 className="text-lg font-semibold">
                                {level.name}
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Consulter les éléments
                            </p>
                        </Link>
                    ))}
                </div>

                {!loading && !error && levels.length === 0 && (
                    <p className="text-gray-500">Aucun niveau disponible.</p>
                )}
            </div>
        </AppLayout>
    );
}
