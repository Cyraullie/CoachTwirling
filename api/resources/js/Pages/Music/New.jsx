import { useState } from "react";
import { Link } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "../../Layouts/AppLayout";

export default function NewMusic() {
    const [name, setName] = useState("");
    const [music, setMusic] = useState(null);
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const submit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!music) {
            setError("Veuillez sélectionner un fichier MP3.");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("music", music);

        if (image) {
            formData.append("image", image);
        }

        setLoading(true);

        try {
            await axios.post("/api/musics", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setSuccess("Musique ajoutée avec succès !");
            setName("");
            setMusic(null);
            setImage(null);

            event.target.reset();
        } catch (err) {
            const response = err.response;

            if (response?.status === 422) {
                const errors = response.data.errors || {};
                setError(
                    Object.values(errors).flat().join(" ") ||
                        "Les données fournies sont invalides.",
                );
            } else if (response?.status === 403) {
                setError(
                    "Vous n'avez pas l'autorisation d'ajouter une musique.",
                );
            } else {
                setError(
                    response?.data?.message ||
                        "Une erreur est survenue pendant l'ajout.",
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppLayout title="Ajouter une musique">
            <div className="mx-auto max-w-2xl">
                <div className="mb-6">
                    <Link
                        href="/music"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        ← Retour aux musiques
                    </Link>

                    <h1 className="mt-4 text-3xl font-bold">
                        Ajouter une musique
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Ajoutez un fichier audio et sa pochette à la
                        bibliothèque.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-2xl bg-white p-6 shadow-sm"
                >
                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg bg-red-100 p-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    {success && (
                        <div
                            role="status"
                            className="rounded-lg bg-green-100 p-3 text-sm text-green-700"
                        >
                            {success}{" "}
                            <Link
                                href="/music"
                                className="font-semibold underline"
                            >
                                Voir la bibliothèque
                            </Link>
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="name"
                            className="mb-2 block font-semibold"
                        >
                            Nom de la musique
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={255}
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="Ex. Musique d'entraînement"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="music"
                            className="mb-2 block font-semibold"
                        >
                            Fichier audio (MP3)
                        </label>

                        <input
                            id="music"
                            type="file"
                            accept=".mp3,audio/mpeg"
                            required
                            onChange={(event) =>
                                setMusic(event.target.files?.[0] || null)
                            }
                            className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Taille maximale : 50 Mo.
                        </p>

                        {music && (
                            <p className="mt-2 text-sm text-gray-600">
                                Fichier sélectionné : {music.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="image"
                            className="mb-2 block font-semibold"
                        >
                            Pochette (facultative)
                        </label>

                        <input
                            id="image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                setImage(event.target.files?.[0] || null)
                            }
                            className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            JPG, PNG ou WebP — 5 Mo maximum.
                        </p>

                        {image && (
                            <p className="mt-2 text-sm text-gray-600">
                                Image sélectionnée : {image.name}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap justify-end gap-3">
                        <Link
                            href="/music"
                            className="rounded-lg border border-gray-300 px-5 py-3 font-semibold hover:bg-gray-50"
                        >
                            Annuler
                        </Link>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? "Envoi en cours..."
                                : "Ajouter la musique"}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
