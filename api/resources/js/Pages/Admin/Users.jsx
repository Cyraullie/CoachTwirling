import { useEffect, useState } from "react";
import { Head, usePage } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "@/Layouts/AppLayout";

const emptyForm = {
    name: "",
    email: "",
    password: "",
    is_coach: false,
    is_admin: false,
};

export default function Users() {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;

    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadUsers = async () => {
        try {
            const response = await axios.get("/api/users");
            setUsers(response.data);
        } catch {
            setError("Impossible de charger les comptes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const updateUser = (id, field, value) => {
        setUsers((current) =>
            current.map((user) =>
                user.id === id ? { ...user, [field]: value } : user,
            ),
        );
    };

    const createUser = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await axios.post("/api/users", form);
            setForm(emptyForm);
            setSuccess("Compte créé avec succès.");
            await loadUsers();
        } catch (err) {
            setError(
                err.response?.data?.message ??
                    Object.values(err.response?.data?.errors ?? {}).flat()[0] ??
                    "Impossible de créer le compte.",
            );
        } finally {
            setSaving(false);
        }
    };

    const saveUser = async (user) => {
        setError("");
        setSuccess("");

        try {
            await axios.put(`/api/users/${user.id}`, {
                name: user.name,
                email: user.email,
                is_coach: user.is_coach,
                is_admin: user.is_admin,
            });

            setSuccess(`Compte de ${user.name} modifié.`);
            await loadUsers();
        } catch (err) {
            setError(
                Object.values(err.response?.data?.errors ?? {}).flat()[0] ??
                    err.response?.data?.message ??
                    "Impossible de modifier ce compte.",
            );
            await loadUsers();
        }
    };

    const deleteUser = async (user) => {
        if (
            !window.confirm(
                `Supprimer définitivement le compte de ${user.name} ?`,
            )
        ) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await axios.delete(`/api/users/${user.id}`);
            setUsers((current) =>
                current.filter((item) => item.id !== user.id),
            );
            setSuccess(`Compte de ${user.name} supprimé.`);
        } catch (err) {
            setError(
                Object.values(err.response?.data?.errors ?? {}).flat()[0] ??
                    err.response?.data?.message ??
                    "Impossible de supprimer ce compte.",
            );
        }
    };

    return (
        <AppLayout title="Gestion des comptes">
            <Head title="Gestion des comptes" />

            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold">Gestion des comptes</h1>
                    <p className="mt-1 text-gray-600">
                        Créer des comptes et gérer leurs permissions.
                    </p>
                </div>

                {error && (
                    <p className="rounded-lg bg-red-100 p-3 text-red-800">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="rounded-lg bg-green-100 p-3 text-green-800">
                        {success}
                    </p>
                )}

                <section className="rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-4 text-xl font-bold">Créer un compte</h2>

                    <form onSubmit={createUser} className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <input
                                required
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                placeholder="Nom complet"
                                className="rounded-lg border px-3 py-2"
                            />

                            <input
                                required
                                type="email"
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                                placeholder="Adresse e-mail"
                                className="rounded-lg border px-3 py-2"
                            />

                            <input
                                required
                                type="password"
                                minLength={12}
                                value={form.password}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        password: e.target.value,
                                    })
                                }
                                placeholder="Mot de passe (12 caractères minimum)"
                                className="rounded-lg border px-3 py-2 md:col-span-2"
                            />
                        </div>

                        <div className="flex flex-wrap gap-6">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.is_coach}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            is_coach: e.target.checked,
                                        })
                                    }
                                />
                                Coach
                            </label>

                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.is_admin}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            is_admin: e.target.checked,
                                        })
                                    }
                                />
                                Administrateur
                            </label>
                        </div>

                        <button
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving ? "Création..." : "Créer le compte"}
                        </button>
                    </form>
                </section>

                <section className="rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-4 text-xl font-bold">
                        Comptes existants ({users.length})
                    </h2>

                    {loading ? (
                        <p>Chargement...</p>
                    ) : (
                        <div className="space-y-4">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="grid gap-3 rounded-lg border p-4 md:grid-cols-[1fr_1fr_auto]"
                                >
                                    <input
                                        value={user.name}
                                        onChange={(e) =>
                                            updateUser(
                                                user.id,
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-lg border px-3 py-2"
                                        aria-label="Nom"
                                    />

                                    <input
                                        type="email"
                                        value={user.email}
                                        onChange={(e) =>
                                            updateUser(
                                                user.id,
                                                "email",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-lg border px-3 py-2"
                                        aria-label="E-mail"
                                    />

                                    <div className="flex flex-wrap items-center gap-3 md:col-span-3">
                                        <label className="flex items-center gap-2 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={user.is_coach}
                                                onChange={(e) =>
                                                    updateUser(
                                                        user.id,
                                                        "is_coach",
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            Coach
                                        </label>

                                        <label className="flex items-center gap-2 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={user.is_admin}
                                                onChange={(e) =>
                                                    updateUser(
                                                        user.id,
                                                        "is_admin",
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            Administrateur
                                        </label>

                                        <button
                                            onClick={() => saveUser(user)}
                                            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                        >
                                            Enregistrer
                                        </button>

                                        {user.id !== currentUserId && (
                                            <button
                                                onClick={() => deleteUser(user)}
                                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
                                            >
                                                Supprimer
                                            </button>
                                        )}

                                        {user.id === currentUserId && (
                                            <span className="text-sm text-gray-500">
                                                Ton compte
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
