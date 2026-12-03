import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";

export default function AppLayout({ title, children }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [menuOpen, setMenuOpen] = useState(false);

    const logout = () => {
        router.post("/logout");
    };

    const closeMenu = () => setMenuOpen(false);

    const linkClass =
        "block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-blue-600";

    const adminLinkClass =
        "block rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 hover:text-blue-800";

    return (
        <>
            <Head title={`${title} | CoachTwirling`} />

            <div className="min-h-screen bg-gray-100 text-gray-900">
                <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                        {/* Logo */}
                        <Link
                            href="/"
                            onClick={closeMenu}
                            className="flex shrink-0 items-center gap-3"
                        >
                            <img
                                src="/favicon.png"
                                alt="Logo CoachTwirling"
                                className="h-10 w-10 object-contain"
                            />

                            <span className="text-xl font-bold text-gray-900 sm:text-2xl">
                                CoachTwirling
                            </span>
                        </Link>

                        {/* Navigation ordinateur */}
                        <nav className="hidden items-center gap-1 lg:flex">
                            <Link href="/" className={linkClass}>
                                Accueil
                            </Link>

                            <Link href="/athletes" className={linkClass}>
                                Athlètes
                            </Link>

                            <Link href="/catalogue" className={linkClass}>
                                Catalogue
                            </Link>

                            <Link href="/music" className={linkClass}>
                                Musiques
                            </Link>

                            {user?.is_admin && (
                                <>
                                    <Link
                                        href="/music/new"
                                        className={adminLinkClass}
                                    >
                                        Ajouter une musique
                                    </Link>

                                    <Link
                                        href="/admin/users"
                                        className={adminLinkClass}
                                    >
                                        Gestion des comptes
                                    </Link>
                                </>
                            )}
                        </nav>

                        {/* Utilisateur ordinateur */}
                        <div className="hidden items-center gap-3 lg:flex">
                            <span className="max-w-36 truncate text-sm text-gray-500">
                                {user?.name}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Déconnexion
                            </button>
                        </div>

                        {/* Bouton menu mobile */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={
                                menuOpen ? "Fermer le menu" : "Ouvrir le menu"
                            }
                            aria-expanded={menuOpen}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition hover:bg-gray-100 lg:hidden"
                        >
                            {menuOpen ? (
                                <svg
                                    className="h-6 w-6"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg
                                    className="h-6 w-6"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                >
                                    <path d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Menu mobile */}
                    {menuOpen && (
                        <nav className="border-t border-gray-200 bg-white px-4 py-3 lg:hidden">
                            <div className="mx-auto flex max-w-7xl flex-col gap-1">
                                <Link
                                    href="/"
                                    onClick={closeMenu}
                                    className={linkClass}
                                >
                                    Accueil
                                </Link>

                                <Link
                                    href="/athletes"
                                    onClick={closeMenu}
                                    className={linkClass}
                                >
                                    Athlètes
                                </Link>

                                <Link
                                    href="/catalogue"
                                    onClick={closeMenu}
                                    className={linkClass}
                                >
                                    Catalogue
                                </Link>

                                <Link
                                    href="/music"
                                    onClick={closeMenu}
                                    className={linkClass}
                                >
                                    Musiques
                                </Link>

                                {user?.is_admin && (
                                    <>
                                        <Link
                                            href="/music/new"
                                            onClick={closeMenu}
                                            className={adminLinkClass}
                                        >
                                            Ajouter une musique
                                        </Link>

                                        <Link
                                            href="/admin/users"
                                            onClick={closeMenu}
                                            className={adminLinkClass}
                                        >
                                            Gestion des comptes
                                        </Link>
                                    </>
                                )}

                                <div className="my-2 border-t border-gray-200" />

                                <span className="px-3 py-2 text-sm text-gray-500">
                                    Connecté en tant que {user?.name}
                                </span>

                                <button
                                    onClick={logout}
                                    className="w-full rounded-lg bg-red-600 px-3 py-2 text-left text-sm font-semibold text-white transition hover:bg-red-700"
                                >
                                    Déconnexion
                                </button>
                            </div>
                        </nav>
                    )}
                </header>

                <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
            </div>
        </>
    );
}
