import { useEffect, useRef, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import axios from "axios";
import AppLayout from "../Layouts/AppLayout";

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function Icon({ name, size = 22, className = "" }) {
    const paths = {
        play: <path d="m8 5 12 7-12 7V5Z" />,
        pause: (
            <>
                <path d="M8 5h3v14H8z" />
                <path d="M15 5h3v14h-3z" />
            </>
        ),
        previous: (
            <>
                <path d="m19 5-10 7 10 7V5Z" />
                <path d="M5 5v14" />
            </>
        ),
        next: (
            <>
                <path d="m5 5 10 7-10 7V5Z" />
                <path d="M19 5v14" />
            </>
        ),
        volume: (
            <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M19 5a10 10 0 0 1 0 14" />
            </>
        ),
        mute: (
            <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="m16 9 5 6" />
                <path d="m21 9-5 6" />
            </>
        ),
        playlist: (
            <>
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h10" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
            </>
        ),
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {paths[name]}
        </svg>
    );
}

export default function Music() {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.is_admin;

    const audioRef = useRef(null);
    const seekingRef = useRef(false);

    const [musics, setMusics] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);
    const [showPlaylist, setShowPlaylist] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentMusic = musics[currentIndex];

    useEffect(() => {
        axios
            .get("/api/musics")
            .then((response) => setMusics(response.data))
            .catch(() => setError("Impossible de charger les musiques."))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !currentMusic) return;

        audio.pause();
        audio.currentTime = 0;
        setCurrentTime(0);
        setDuration(0);

        if (isPlaying) {
            audio.play().catch(() => setIsPlaying(false));
        }
    }, [currentIndex, currentMusic?.audio_url]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = volume;
        audio.muted = muted;
    }, [volume, muted]);

    const togglePlay = async () => {
        const audio = audioRef.current;
        if (!audio || !currentMusic) return;

        if (audio.paused) {
            try {
                await audio.play();
                setIsPlaying(true);
            } catch {
                setError("La lecture de cette musique a échoué.");
            }
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    };

    const changeTrack = (index) => {
        if (index < 0 || index >= musics.length) return;
        setCurrentIndex(index);
    };

    const playTrack = (index) => {
        if (index === currentIndex) {
            togglePlay();
        } else {
            setCurrentIndex(index);
            setIsPlaying(true);
        }
    };

    const nextTrack = () => {
        if (musics.length === 0) return;
        setCurrentIndex((index) => (index + 1) % musics.length);
    };

    const previousTrack = () => {
        if (musics.length === 0) return;
        setCurrentIndex((index) =>
            index === 0 ? musics.length - 1 : index - 1,
        );
    };

    const handleSeek = (event) => {
        const audio = audioRef.current;
        if (!audio || !Number.isFinite(audio.duration)) return;

        const time = Number(event.target.value);
        audio.currentTime = time;
        setCurrentTime(time);
    };

    const deleteMusic = (music) => {
        if (!window.confirm(`Supprimer "${music.name}" ?`)) return;

        axios
            .delete(`/api/musics/${music.id}`)
            .then(() => {
                const deletedIndex = musics.findIndex(
                    (item) => item.id === music.id,
                );
                const updated = musics.filter((item) => item.id !== music.id);

                if (deletedIndex === currentIndex) {
                    audioRef.current?.pause();
                    setIsPlaying(false);
                    setCurrentIndex(
                        updated.length === 0
                            ? 0
                            : Math.min(deletedIndex, updated.length - 1),
                    );
                } else if (deletedIndex < currentIndex) {
                    setCurrentIndex((index) => index - 1);
                }

                setMusics(updated);
            })
            .catch(() => {
                setError("Impossible de supprimer cette musique.");
            });
    };

    const buttonClass =
        "flex h-11 w-11 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-blue-600 active:scale-95";

    return (
        <AppLayout title="Musiques">
            <div className="space-y-6">
                {/* En-tête */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Bibliothèque musicale
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {musics.length} musique(s) disponible(s)
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {isAdmin && (
                            <Link
                                href="/music/new"
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
                            >
                                <span className="text-lg">+</span>
                                Ajouter une musique
                            </Link>
                        )}

                        <Link
                            href="/"
                            className="hidden text-sm font-medium text-gray-500 transition hover:text-blue-600 sm:block"
                        >
                            Retour à l'accueil
                        </Link>
                    </div>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="rounded-2xl bg-white py-16 text-center shadow-sm">
                        <p className="text-gray-500">
                            Chargement de la bibliothèque...
                        </p>
                    </div>
                ) : musics.length === 0 ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                        <div className="mb-4 text-5xl text-gray-300">♫</div>
                        <h2 className="text-lg font-semibold">
                            Aucune musique disponible
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            La bibliothèque musicale est actuellement vide.
                        </p>
                        {isAdmin && (
                            <Link
                                href="/music/new"
                                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                Ajouter la première musique
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                        {/* Lecteur */}
                        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                            <div className="p-5 sm:p-8">
                                <div className="mx-auto max-w-md">
                                    {/* Pochette */}
                                    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 shadow-inner">
                                        <div className="aspect-square">
                                            {currentMusic?.image_url ? (
                                                <img
                                                    src={currentMusic.image_url}
                                                    alt={`Pochette de ${currentMusic.name}`}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center">
                                                    <span className="text-8xl text-blue-400">
                                                        ♫
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Titre */}
                                    <div className="mt-6 text-center">
                                        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                                            Lecture en cours
                                        </p>
                                        <h2 className="mt-2 truncate text-2xl font-bold text-gray-900">
                                            {currentMusic?.name}
                                        </h2>
                                    </div>

                                    <audio
                                        ref={audioRef}
                                        src={currentMusic?.audio_url}
                                        preload="metadata"
                                        onTimeUpdate={(event) => {
                                            if (!seekingRef.current) {
                                                setCurrentTime(
                                                    event.currentTarget
                                                        .currentTime,
                                                );
                                            }
                                        }}
                                        onLoadedMetadata={(event) =>
                                            setDuration(event.target.duration)
                                        }
                                        onPlay={() => setIsPlaying(true)}
                                        onPause={() => setIsPlaying(false)}
                                        onEnded={nextTrack}
                                    />

                                    {/* Progression */}
                                    <div className="mt-7">
                                        <input
                                            type="range"
                                            min="0"
                                            max={duration || 0}
                                            step="0.1"
                                            value={Math.min(
                                                currentTime,
                                                duration || 0,
                                            )}
                                            onPointerDown={() => {
                                                seekingRef.current = true;
                                            }}
                                            onPointerUp={() => {
                                                seekingRef.current = false;
                                            }}
                                            onPointerCancel={() => {
                                                seekingRef.current = false;
                                            }}
                                            onChange={handleSeek}
                                            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-blue-600"
                                            aria-label="Position dans la musique"
                                        />
                                        <div className="mt-2 flex justify-between text-xs font-medium tabular-nums text-gray-400">
                                            <span>
                                                {formatTime(currentTime)}
                                            </span>
                                            <span>{formatTime(duration)}</span>
                                        </div>
                                    </div>

                                    {/* Commandes principales */}
                                    <div className="mt-5 flex items-center justify-center gap-6">
                                        <button
                                            onClick={previousTrack}
                                            className={buttonClass}
                                            aria-label="Musique précédente"
                                            title="Précédente"
                                        >
                                            <Icon name="previous" size={25} />
                                        </button>

                                        <button
                                            onClick={togglePlay}
                                            className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-200 transition hover:scale-105 hover:bg-blue-700 active:scale-95"
                                            aria-label={
                                                isPlaying ? "Pause" : "Lecture"
                                            }
                                        >
                                            <Icon
                                                name={
                                                    isPlaying ? "pause" : "play"
                                                }
                                                size={29}
                                            />
                                        </button>

                                        <button
                                            onClick={nextTrack}
                                            className={buttonClass}
                                            aria-label="Musique suivante"
                                            title="Suivante"
                                        >
                                            <Icon name="next" size={25} />
                                        </button>
                                    </div>

                                    {/* Volume et playlist */}
                                    <div className="mt-8 flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">
                                        <button
                                            onClick={() =>
                                                setMuted((value) => !value)
                                            }
                                            className="rounded-lg p-2 text-gray-600 transition hover:bg-white hover:text-blue-600"
                                            aria-label={
                                                muted
                                                    ? "Activer le son"
                                                    : "Couper le son"
                                            }
                                        >
                                            <Icon
                                                name={
                                                    muted || volume === 0
                                                        ? "mute"
                                                        : "volume"
                                                }
                                                size={20}
                                            />
                                        </button>

                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={volume}
                                            onChange={(event) =>
                                                setVolume(
                                                    Number(event.target.value),
                                                )
                                            }
                                            className="h-1.5 flex-1 cursor-pointer accent-blue-600"
                                            aria-label="Volume"
                                        />

                                        <span className="w-9 text-right text-xs tabular-nums text-gray-500">
                                            {Math.round(volume * 100)}%
                                        </span>

                                        <div className="mx-1 h-6 w-px bg-gray-200" />

                                        <button
                                            onClick={() =>
                                                setShowPlaylist(
                                                    (value) => !value,
                                                )
                                            }
                                            className={`rounded-lg p-2 transition ${
                                                showPlaylist
                                                    ? "bg-blue-100 text-blue-700"
                                                    : "text-gray-500 hover:bg-white"
                                            }`}
                                            aria-label={
                                                showPlaylist
                                                    ? "Masquer la playlist"
                                                    : "Afficher la playlist"
                                            }
                                            title="Playlist"
                                        >
                                            <Icon name="playlist" size={21} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Playlist */}
                        {showPlaylist && (
                            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                                    <div>
                                        <h2 className="font-bold text-gray-900">
                                            Playlist
                                        </h2>
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            {musics.length} titres
                                        </p>
                                    </div>
                                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                        {currentIndex + 1}/{musics.length}
                                    </span>
                                </div>

                                <div className="max-h-[560px] space-y-1 overflow-y-auto p-3">
                                    {musics.map((music, index) => {
                                        const active = index === currentIndex;

                                        return (
                                            <div
                                                key={music.id}
                                                className={`group flex items-center gap-3 rounded-xl p-3 transition ${
                                                    active
                                                        ? "bg-blue-50 ring-1 ring-blue-100"
                                                        : "hover:bg-gray-50"
                                                }`}
                                            >
                                                <button
                                                    onClick={() =>
                                                        playTrack(index)
                                                    }
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${
                                                        active
                                                            ? "bg-blue-600 text-white"
                                                            : "bg-gray-100 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-700"
                                                    }`}
                                                    aria-label={`Lire ${music.name}`}
                                                >
                                                    <Icon
                                                        name={
                                                            active && isPlaying
                                                                ? "pause"
                                                                : "play"
                                                        }
                                                        size={18}
                                                    />
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        changeTrack(index)
                                                    }
                                                    className="min-w-0 flex-1 text-left"
                                                >
                                                    <span
                                                        className={`block truncate text-sm font-semibold ${
                                                            active
                                                                ? "text-blue-700"
                                                                : "text-gray-800"
                                                        }`}
                                                    >
                                                        {music.name}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-gray-400">
                                                        {active && isPlaying
                                                            ? "En cours de lecture"
                                                            : active
                                                              ? "Sélectionnée"
                                                              : `Piste ${index + 1}`}
                                                    </span>
                                                </button>

                                                {isAdmin && (
                                                    <button
                                                        onClick={() =>
                                                            deleteMusic(music)
                                                        }
                                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                                                        aria-label={`Supprimer ${music.name}`}
                                                        title="Supprimer"
                                                    >
                                                        <Icon
                                                            name="trash"
                                                            size={17}
                                                        />
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
