
import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

export default function Elements({ groupElementId, levelId }) {
    const [groupName, setGroupName] = useState("");
    const [levelName, setLevelName] = useState("");
    const [elements, setElements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            axios.get(`/api/group_elements/${groupElementId}/levels/${levelId}`),
            axios.get(`/api/group_elements/${groupElementId}/levels/${levelId}/elements`),
        ])
            .then(([levelResponse, elementsResponse]) => {
                setGroupName(levelResponse.data[0]);
                setLevelName(levelResponse.data[1]);
                setElements(elementsResponse.data);
            })
            .catch(() => setError("Impossible de charger les éléments."))
            .finally(() => setLoading(false));
    }, [groupElementId, levelId]);

    return (
        <AppLayout title="Éléments">
            <div className="mx-auto max-w-5xl p-6">
                <Link
                    href={`/catalogue/${groupElementId}`}
                    className="text-sm text-blue-600 hover:underline"
                >
                    ← Retour aux niveaux
                </Link>

                <p className="mt-5 text-sm text-gray-500">{groupName}</p>
                <h1 className="mb-6 text-2xl font-bold">{levelName || "Éléments"}</h1>

                {loading && <p>Chargement...</p>}
                {error && <p className="text-red-600">{error}</p>}

                <div className="grid gap-4 sm:grid-cols-2">
                    {elements.map((element) => (
                        <Link
                            key={element.id}
                            href={`/catalogue/${groupElementId}/niveau/${levelId}/element/${element.id}`}
                            className="rounded-lg bg-white p-6 shadow transition hover:shadow-md"
                        >
                            <h2 className="text-lg font-semibold">{element.name}</h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Voir les variations et les progressions
                            </p>
                        </Link>
                    ))}
                </div>

                {!loading && !error && elements.length === 0 && (
                    <p className="text-gray-500">Aucun élément disponible.</p>
                )}
            </div>
        </AppLayout>
    );
}
