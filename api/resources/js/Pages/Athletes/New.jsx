import { useEffect, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

export default function New() {
    const [firstname, setFirstname] = useState("");
    const [group1, setGroup1] = useState("");
    const [group2, setGroup2] = useState("");
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        axios
            .get("/api/athlete-groups")
            .then((response) => setGroups(response.data))
            .catch(() => setError("Impossible de charger les groupes."))
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSaving(true);

        try {
            await axios.post("/api/newAthlete", {
                firstname: firstname.trim(),
                group1: group1 === "" ? null : Number(group1),
                group2: group2 === "" ? null : Number(group2),
            });

            router.visit("/athletes");
        } catch (err) {
            if (err.response?.status === 422) {
                setError(
                    Object.values(err.response.data.errors ?? {})
                        .flat()
                        .join(" "),
                );
            } else {
                setError(
                    err.response?.data?.message ??
                        "Impossible d'ajouter cet athlète.",
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <AppLayout title="Ajouter un athlète">
            <Head title="Ajouter un athlète" />

            <div className="mx-auto max-w-2xl space-y-6">
                <div>
                    <Link
                        href="/athletes"
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                        ← Retour aux athlètes
                    </Link>

                    <h1 className="mt-4 text-3xl font-bold">
                        Ajouter un athlète
                    </h1>
                    <p className="mt-1 text-gray-600">
                        Renseigne son prénom et ses groupes d'entraînement.
                    </p>
                </div>

                {error && (
                    <div className="rounded-lg bg-red-100 p-3 text-red-800">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-xl bg-white p-6 shadow"
                >
                    <div>
                        <label className="mb-2 block font-medium">Prénom</label>
                        <input
                            type="text"
                            value={firstname}
                            onChange={(e) => setFirstname(e.target.value)}
                            required
                            maxLength={255}
                            className="w-full rounded-lg border px-3 py-2"
                            placeholder="Prénom de l'athlète"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            Groupe 1
                        </label>
                        <select
                            value={group1}
                            onChange={(e) => setGroup1(e.target.value)}
                            disabled={loading}
                            className="w-full rounded-lg border px-3 py-2"
                        >
                            <option value="">Aucun groupe</option>
                            {groups.map((group) => (
                                <option key={group.id} value={group.id}>
                                    {group.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium">
                            Groupe 2
                        </label>
                        <select
                            value={group2}
                            onChange={(e) => setGroup2(e.target.value)}
                            disabled={loading}
                            className="w-full rounded-lg border px-3 py-2"
                        >
                            <option value="">Aucun groupe</option>
                            {groups.map((group) => (
                                <option key={group.id} value={group.id}>
                                    {group.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 pt-2">
                        <Link
                            href="/athletes"
                            className="rounded-lg border px-4 py-2 font-medium hover:bg-gray-50"
                        >
                            Annuler
                        </Link>

                        <button
                            type="submit"
                            disabled={saving || loading || !firstname.trim()}
                            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving ? "Ajout en cours..." : "Ajouter l'athlète"}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
