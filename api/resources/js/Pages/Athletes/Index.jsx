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
    const [deleting, setDeleting] = useState(null);

    useEffect(() => {
        Promise.all([
            axios.get("/api/athletes"),
            axios.get("/api/athlete-groups"),
        ])
            .then(([athletesResponse, groupsResponse]) => {
                setAthletes(athletesResponse.data);
                setGroups(groupsResponse.data);
            })
            .catch(() => setError("Impossible de charger les données."))
            .finally(() => setLoading(false));
    }, []);

    const updateAthlete = (id, field, value) => {
        setAthletes((current) =>
            current.map((athlete) =>
                athlete.id === id ? { ...athlete, [field]: value } : athlete,
            ),
        );
    };

    const saveAthlete = async (athlete) => {
        setSaving(athlete.id);
        setError("");
        setSuccess("");

        try {
            await axios.post(`/api/athlete/${athlete.id}`, {
                firstname: athlete.firstname,
                group1: athlete.group_athlete_id1 ?? "aucun",
                group2: athlete.group_athlete_id2 ?? "aucun",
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

    const deleteAthlete = async (athlete) => {
        const confirmed = window.confirm(
            `Voulez-vous vraiment supprimer ${athlete.firstname} ?\n\nToutes ses données de progression seront également supprimées.`,
        );

        if (!confirmed) return;

        setDeleting(athlete.id);
        setError("");
        setSuccess("");

        try {
            await axios.delete(`/api/athlete/${athlete.id}`);

            setAthletes((current) =>
                current.filter((item) => item.id !== athlete.id),
            );

            setSuccess(`${athlete.firstname} a été supprimé.`);
        } catch (err) {
            setError(
                err.response?.data?.message ??
                    "Impossible de supprimer cet athlète.",
            );
        } finally {
            setDeleting(null);
        }
    };

    const renderGroupField = (athlete, field, label) => (
        <div className="min-w-0">
            <label className="mb-1 block text-sm font-medium text-gray-600">
                {label}
            </label>

            {canManage ? (
                <select
                    value={athlete[field] ?? ""}
                    onChange={(e) =>
                        updateAthlete(
                            athlete.id,
                            field,
                            e.target.value ? Number(e.target.value) : null,
                        )
                    }
                    className="w-full min-h-11 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                    <option value="">Aucun</option>
                    {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                            {group.name}
                        </option>
                    ))}
                </select>
            ) : (
                <p className="rounded-lg bg-gray-50 px-3 py-2 text-gray-800">
                    {label === "Groupe 1"
                        ? (athlete.groupAthlete1?.name ?? "Aucun")
                        : (athlete.groupAthlete2?.name ?? "Aucun")}
                </p>
            )}
        </div>
    );

    const renderActions = (athlete) => (
        <div className="flex flex-col gap-2 sm:flex-row">
            <button
                onClick={() => saveAthlete(athlete)}
                disabled={saving === athlete.id || deleting === athlete.id}
                className="min-h-11 flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {saving === athlete.id ? "Enregistrement..." : "Enregistrer"}
            </button>

            {user?.is_admin && (
                <button
                    onClick={() => deleteAthlete(athlete)}
                    disabled={deleting === athlete.id || saving === athlete.id}
                    className="min-h-11 flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {deleting === athlete.id ? "Suppression..." : "Supprimer"}
                </button>
            )}
        </div>
    );

    return (
        <AppLayout title="Athlètes">
            <Head title="Athlètes" />

            <div className="mx-auto w-full max-w-7xl space-y-5 px-1 sm:space-y-6 sm:px-2">
                {/* En-tête */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            Athlètes
                        </h1>
                        <p className="mt-1 text-sm text-gray-600 sm:text-base">
                            Gestion des athlètes et de leurs groupes.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href="/athletes/new"
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                        >
                            + Ajouter un athlète
                        </Link>
                    )}
                </div>

                {/* Messages */}
                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
                    >
                        {error}
                    </div>
                )}

                {success && (
                    <div
                        role="status"
                        className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
                    >
                        {success}
                    </div>
                )}

                {/* Chargement */}
                {loading ? (
                    <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
                        Chargement des athlètes...
                    </div>
                ) : athletes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
                        <p className="font-medium text-gray-700">
                            Aucun athlète pour le moment.
                        </p>
                        {canManage && (
                            <p className="mt-1 text-sm text-gray-500">
                                Utilise le bouton ci-dessus pour en ajouter un.
                            </p>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Affichage mobile : cartes */}
                        <div className="grid grid-cols-1 gap-3 md:hidden">
                            {athletes.map((athlete) => (
                                <article
                                    key={athlete.id}
                                    className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                                            {athlete.firstname
                                                ?.charAt(0)
                                                ?.toUpperCase() ?? "?"}
                                        </div>

                                        {canManage ? (
                                            <div className="min-w-0 flex-1">
                                                <label className="mb-1 block text-xs font-medium text-gray-500">
                                                    Prénom
                                                </label>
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
                                                    className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-base font-semibold text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                                />
                                            </div>
                                        ) : (
                                            <h2 className="min-w-0 flex-1 text-lg font-semibold text-gray-900">
                                                {athlete.firstname}
                                            </h2>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {renderGroupField(
                                            athlete,
                                            "group_athlete_id1",
                                            "Groupe 1",
                                        )}
                                        {renderGroupField(
                                            athlete,
                                            "group_athlete_id2",
                                            "Groupe 2",
                                        )}
                                    </div>

                                    {canManage && (
                                        <div className="border-t border-gray-100 pt-3">
                                            {renderActions(athlete)}
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>

                        {/* Affichage tablette / ordinateur : tableau */}
                        <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="border-b bg-gray-50 text-sm text-gray-600">
                                        <tr>
                                            <th className="px-5 py-4 font-semibold">
                                                Prénom
                                            </th>
                                            <th className="px-5 py-4 font-semibold">
                                                Groupe 1
                                            </th>
                                            <th className="px-5 py-4 font-semibold">
                                                Groupe 2
                                            </th>
                                            {canManage && (
                                                <th className="px-5 py-4 font-semibold">
                                                    Actions
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {athletes.map((athlete) => (
                                            <tr
                                                key={athlete.id}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-3">
                                                    {canManage ? (
                                                        <input
                                                            value={
                                                                athlete.firstname ??
                                                                ""
                                                            }
                                                            onChange={(e) =>
                                                                updateAthlete(
                                                                    athlete.id,
                                                                    "firstname",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="min-h-10 w-full min-w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                                        />
                                                    ) : (
                                                        <span className="font-medium text-gray-900">
                                                            {athlete.firstname}
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-3">
                                                    {renderGroupField(
                                                        athlete,
                                                        "group_athlete_id1",
                                                        "Groupe 1",
                                                    )}
                                                </td>

                                                <td className="px-5 py-3">
                                                    {renderGroupField(
                                                        athlete,
                                                        "group_athlete_id2",
                                                        "Groupe 2",
                                                    )}
                                                </td>

                                                {canManage && (
                                                    <td className="px-5 py-3">
                                                        {renderActions(athlete)}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
