import { useEffect, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

const STATUSES = [
    { value: "PC", label: "Pas commencé" },
    { value: "C", label: "En cours" },
    { value: "R", label: "Réussi" },
    { value: "V", label: "Validé" },
];

function getVimeoEmbedUrl(link) {
    if (!link) return null;

    try {
        const url = new URL(link);

        if (!url.hostname.endsWith("vimeo.com")) return null;

        const parts = url.pathname.split("/").filter(Boolean);
        const videoId = parts[0];

        if (!videoId || !/^\d+$/.test(videoId)) return null;

        const hash = parts[1];

        return `https://player.vimeo.com/video/${videoId}${
            hash ? `?h=${encodeURIComponent(hash)}` : ""
        }`;
    } catch {
        return null;
    }
}

function getAthleteName(athlete) {
    return (
        [athlete.firstname, athlete.lastname].filter(Boolean).join(" ") ||
        athlete.name ||
        `Athlète #${athlete.id}`
    );
}

function getAthleteStatus(athlete, variationId) {
    const stateElements = athlete.state_elements || athlete.stateElements || [];

    const state = stateElements.find(
        (item) => Number(item.variation_id) === Number(variationId),
    );

    return state?.state || "PC";
}

export default function Variations({ groupElementId, levelId, elementId }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const canManageProgress = user?.is_admin || user?.is_coach;

    const [variations, setVariations] = useState([]);
    const [athletes, setAthletes] = useState([]);
    const [groups, setGroups] = useState([]);
    const [element, setElement] = useState(null);

    const [openVariations, setOpenVariations] = useState({});
    const [openGroups, setOpenGroups] = useState({});
    const [saving, setSaving] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get(
                `/api/group_elements/${groupElementId}/levels/${levelId}/elements/${elementId}/variations`,
            )
            .then((response) => {
                const data = response.data;

                setVariations(data[0] || []);
                setAthletes(data[1] || []);
                setGroups(data[2] || []);
                setElement(data[3] || null);
            })
            .catch(() => {
                setError("Impossible de charger les variations.");
            })
            .finally(() => setLoading(false));
    }, [groupElementId, levelId, elementId]);

    const toggleVariation = (variationId) => {
        setOpenVariations((previous) => ({
            ...previous,
            [variationId]: !previous[variationId],
        }));
    };

    const toggleGroup = (variationId, groupId) => {
        const key = `${variationId}-${groupId}`;

        setOpenGroups((previous) => ({
            ...previous,
            [key]: !previous[key],
        }));
    };

    const updateStatus = async (variationId, athleteId, status) => {
        const key = `${variationId}-${athleteId}`;

        setSaving((previous) => ({ ...previous, [key]: true }));
        setError("");

        try {
            await axios.post("/api/state_element", {
                variation_id: variationId,
                athlete_id: athleteId,
                state: status,
            });

            setAthletes((previous) =>
                previous.map((athlete) => {
                    if (Number(athlete.id) !== Number(athleteId)) {
                        return athlete;
                    }

                    const stateElements = [
                        ...(athlete.state_elements ||
                            athlete.stateElements ||
                            []),
                    ];

                    const existingIndex = stateElements.findIndex(
                        (item) =>
                            Number(item.variation_id) === Number(variationId),
                    );

                    if (existingIndex >= 0) {
                        stateElements[existingIndex] = {
                            ...stateElements[existingIndex],
                            state: status,
                        };
                    } else {
                        stateElements.push({
                            variation_id: variationId,
                            athlete_id: athleteId,
                            state: status,
                        });
                    }

                    return {
                        ...athlete,
                        state_elements: stateElements,
                    };
                }),
            );
        } catch {
            setError(
                "Impossible d'enregistrer cette progression. Vérifie tes droits et réessaie.",
            );
        } finally {
            setSaving((previous) => ({ ...previous, [key]: false }));
        }
    };

    const videoUrl = getVimeoEmbedUrl(element?.link);

    return (
        <AppLayout title={element?.name || "Variations"}>
            <div className="mx-auto max-w-6xl p-6">
                <Link
                    href={`/catalogue/${groupElementId}/niveau/${levelId}`}
                    className="text-sm text-blue-600 hover:underline"
                >
                    ← Retour aux éléments
                </Link>

                <h1 className="my-6 text-2xl font-bold">
                    {element?.name || "Variations"}
                </h1>

                {loading && <p>Chargement...</p>}

                {error && (
                    <p className="mb-4 rounded bg-red-100 p-3 text-red-700">
                        {error}
                    </p>
                )}

                {!loading && element?.link && (
                    <section className="mb-8">
                        <h2 className="mb-3 text-lg font-semibold text-gray-900">
                            Vidéo de démonstration
                        </h2>

                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="font-semibold text-gray-900">
                                        {element.name}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Voir la démonstration complète sur Vimeo
                                    </p>
                                </div>

                                <a
                                    href={element.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="h-5 w-5"
                                    >
                                        <path d="M14 3h7v7" />
                                        <path d="M10 14 21 3" />
                                        <path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6" />
                                    </svg>
                                    Voir sur Vimeo
                                </a>
                            </div>
                        </div>
                    </section>
                )}

                {!loading && (
                    <section>
                        <h2 className="mb-4 text-xl font-semibold">
                            Variations et progressions
                        </h2>

                        {variations.length === 0 && (
                            <p className="text-gray-500">
                                Aucune variation pour cet élément.
                            </p>
                        )}

                        <div className="space-y-4">
                            {variations.map((variation) => (
                                <div
                                    key={variation.id}
                                    className="overflow-hidden rounded-lg bg-white shadow"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toggleVariation(variation.id)
                                        }
                                        className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50"
                                    >
                                        <span className="font-semibold">
                                            {variation.name}
                                        </span>
                                        <span className="text-gray-500">
                                            {openVariations[variation.id]
                                                ? "−"
                                                : "+"}
                                        </span>
                                    </button>

                                    {openVariations[variation.id] && (
                                        <div className="space-y-3 border-t p-4">
                                            {groups.map((group) => {
                                                const groupAthletes =
                                                    athletes.filter(
                                                        (athlete) =>
                                                            Number(
                                                                athlete.group_athlete_id1,
                                                            ) ===
                                                                Number(
                                                                    group.id,
                                                                ) ||
                                                            Number(
                                                                athlete.group_athlete_id2,
                                                            ) ===
                                                                Number(
                                                                    group.id,
                                                                ),
                                                    );

                                                const groupKey = `${variation.id}-${group.id}`;

                                                return (
                                                    <div
                                                        key={group.id}
                                                        className="rounded border"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toggleGroup(
                                                                    variation.id,
                                                                    group.id,
                                                                )
                                                            }
                                                            className="flex w-full items-center justify-between bg-gray-50 p-3 text-left font-medium hover:bg-gray-100"
                                                        >
                                                            <span>
                                                                {group.name}
                                                                <span className="ml-2 text-sm font-normal text-gray-500">
                                                                    (
                                                                    {
                                                                        groupAthletes.length
                                                                    }
                                                                    )
                                                                </span>
                                                            </span>

                                                            <span className="text-gray-500">
                                                                {openGroups[
                                                                    groupKey
                                                                ]
                                                                    ? "−"
                                                                    : "+"}
                                                            </span>
                                                        </button>

                                                        {openGroups[
                                                            groupKey
                                                        ] && (
                                                            <div className="divide-y">
                                                                {groupAthletes.length ===
                                                                    0 && (
                                                                    <p className="p-3 text-sm text-gray-500">
                                                                        Aucun
                                                                        athlète
                                                                        dans ce
                                                                        groupe.
                                                                    </p>
                                                                )}

                                                                {groupAthletes.map(
                                                                    (
                                                                        athlete,
                                                                    ) => {
                                                                        const status =
                                                                            getAthleteStatus(
                                                                                athlete,
                                                                                variation.id,
                                                                            );

                                                                        const saveKey = `${variation.id}-${athlete.id}`;

                                                                        return (
                                                                            <div
                                                                                key={
                                                                                    athlete.id
                                                                                }
                                                                                className="flex flex-col justify-between gap-2 p-3 sm:flex-row sm:items-center"
                                                                            >
                                                                                <span className="font-medium">
                                                                                    {getAthleteName(
                                                                                        athlete,
                                                                                    )}
                                                                                </span>

                                                                                {canManageProgress ? (
                                                                                    <div className="flex items-center gap-2">
                                                                                        <select
                                                                                            value={
                                                                                                status
                                                                                            }
                                                                                            disabled={
                                                                                                saving[
                                                                                                    saveKey
                                                                                                ]
                                                                                            }
                                                                                            onChange={(
                                                                                                event,
                                                                                            ) =>
                                                                                                updateStatus(
                                                                                                    variation.id,
                                                                                                    athlete.id,
                                                                                                    event
                                                                                                        .target
                                                                                                        .value,
                                                                                                )
                                                                                            }
                                                                                            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm disabled:opacity-50"
                                                                                        >
                                                                                            {STATUSES.map(
                                                                                                (
                                                                                                    option,
                                                                                                ) => (
                                                                                                    <option
                                                                                                        key={
                                                                                                            option.value
                                                                                                        }
                                                                                                        value={
                                                                                                            option.value
                                                                                                        }
                                                                                                    >
                                                                                                        {
                                                                                                            option.label
                                                                                                        }
                                                                                                    </option>
                                                                                                ),
                                                                                            )}
                                                                                        </select>

                                                                                        {saving[
                                                                                            saveKey
                                                                                        ] && (
                                                                                            <span className="text-xs text-gray-500">
                                                                                                Enregistrement...
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    <span className="text-sm text-gray-600">
                                                                                        {
                                                                                            STATUSES.find(
                                                                                                (
                                                                                                    option,
                                                                                                ) =>
                                                                                                    option.value ===
                                                                                                    status,
                                                                                            )
                                                                                                ?.label
                                                                                        }
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
