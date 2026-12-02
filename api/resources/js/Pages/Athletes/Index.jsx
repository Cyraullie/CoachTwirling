import { useEffect, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

export default function Index() {
    const { auth } = usePage().props;
    const user = auth?.user;

    const canManage = user?.is_admin || user?.is_coach;

    const [athletes, setAthletes] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [athletesResponse, groupsResponse] = await Promise.all([
                axios.get("/api/athletes"),
                axios.get("/api/group_elements").catch(() => null),
            ]);

            const groupAthletesResponse = await axios
                .get("/api/athlete-groups")
                .catch(() => null);

            setAthletes(athletesResponse.data);
            setGroups(groupAthletesResponse?.data ?? []);
        } catch (err) {
            setError("Impossible de charger les athlètes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const updateAthlete = (id, field, value) => {
        setAthletes((current) =>
            current.map((athlete) =>
                athlete.id === id ? { ...athlete, [field]: value } : athlete,
            ),
        );
    };

    const saveAthlete = async (athlete) => {
        try {
            setSaving(athlete.id);
            setError("");
            setSuccess("");

            await axios.post(`/api/athlete/${athlete.id}`, {
                firstname: athlete.firstname,
                group1: athlete.group1 ?? "aucun",
                group2: athlete.group2 ?? "aucun",
            });

            setSuccess(`${athlete.firstname} a été enregistré.`);
        } catch (err) {
            setError(
                err.response?.data?.message ??
                    "Impossible d'enregistrer cet athlète.",
            );
        } finally {
            setSaving(null);
        }
    };

    return (
        <AppLayout title="Athlètes">
            <Head title="Athlètes | CoachTwirling" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">Athlètes</h1>
                        <p className="mt-1 text-gray-600">
                            Gestion des athlètes et de leurs groupes.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/athletes/new"
                            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                        >
                            Ajouter un athlète
                        </Link>
                    )}
                </div>

                {error && (
                    <div className="rounded-lg bg-red-100 p-3 text-red-800">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-lg bg-green-100 p-3 text-green-800">
                        {success}
                    </div>
                )}

                {loading ? (
                    <p>Chargement des athlètes...</p>
                ) : athletes.length === 0 ? (
                    <p className="rounded-lg bg-white p-6 text-gray-600">
                        Aucun athlète trouvé.
                    </p>
                ) : (
                    <div className="overflow-x-auto rounded-xl bg-white shadow">
                        <table className="w-full text-left">
                            <thead className="border-b bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3">Prénom</th>
                                    <th className="px-4 py-3">Groupe 1</th>
                                    <th className="px-4 py-3">Groupe 2</th>
                                    {canManage && (
                                        <th className="px-4 py-3">Action</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {athletes.map((athlete) => (
                                    <tr
                                        key={athlete.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-4 py-3">
                                            {canManage ? (
                                                <input
                                                    value={
                                                        athlete.firstname ?? ""
                                                    }
                                                    onChange={(e) =>
                                                        updateAthlete(
                                                            athlete.id,
                                                            "firstname",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border px-3 py-2"
                                                />
                                            ) : (
                                                athlete.firstname
                                            )}
                                        </td>

                                        {["group1", "group2"].map((field) => (
                                            <td
                                                key={field}
                                                className="px-4 py-3"
                                            >
                                                {canManage ? (
                                                    <select
                                                        value={
                                                            athlete[field] ?? ""
                                                        }
                                                        onChange={(e) =>
                                                            updateAthlete(
                                                                athlete.id,
                                                                field,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-lg border px-3 py-2"
                                                    >
                                                        <option value="">
                                                            Aucun
                                                        </option>
                                                        {groups.map((group) => (
                                                            <option
                                                                key={group.id}
                                                                value={group.id}
                                                            >
                                                                {group.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    (groups.find(
                                                        (group) =>
                                                            String(group.id) ===
                                                            String(
                                                                athlete[field],
                                                            ),
                                                    )?.name ?? "Aucun")
                                                )}
                                            </td>
                                        ))}

                                        {canManage && (
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() =>
                                                        saveAthlete(athlete)
                                                    }
                                                    disabled={
                                                        saving === athlete.id
                                                    }
                                                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                                >
                                                    {saving === athlete.id
                                                        ? "Enregistrement..."
                                                        : "Enregistrer"}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
