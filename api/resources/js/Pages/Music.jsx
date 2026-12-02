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

export default function Music() {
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
            .then((response) => {
                setMusics(response.data);
            })
            .catch(() => {
                setError("Impossible de charger les musiques.");
            })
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
                    setCurrentIndex(0);
                } else if (deletedIndex < currentIndex) {
                    setCurrentIndex((index) => index - 1);
                }

                setMusics(updated);
            })
            .catch(() => {
                setError("Impossible de supprimer cette musique.");
            });
    };

    return (
        <AppLayout title="Musiques">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Bibliothèque musicale
                        </h1>
                        <p className="mt-1 text-gray-500">
                            {musics.length} musique(s)
                        </p>
                    </div>

                    <Link
                        href="/"
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        Retour à l'accueil
                    </Link>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg bg-red-100 p-3 text-red-700"
                    >
                        {error}
                    </div>
                )}

                {loading ? (
                    <p className="py-12 text-center text-gray-500">
                        Chargement...
                    </p>
                ) : musics.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                        <p className="text-lg font-semibold">
                            Aucune musique disponible
                        </p>
                        <p className="mt-2 text-gray-500">
                            La bibliothèque est actuellement vide.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                        <section className="rounded-2xl bg-white p-6 shadow-sm">
                            <div className="mx-auto max-w-md">
                                <div className="aspect-square overflow-hidden rounded-xl bg-gray-100">
                                    {currentMusic?.image_url ? (
                                        <img
                                            src={currentMusic.image_url}
                                            alt={`Pochette de ${currentMusic.name}`}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-gray-400">
                                            <span className="text-7xl">♫</span>
                                        </div>
                                    )}
                                </div>

                                <h2 className="mt-5 truncate text-center text-xl font-bold">
                                    {currentMusic?.name}
                                </h2>

                                <audio
                                    ref={audioRef}
                                    src={currentMusic?.audio_url}
                                    loop
                                    preload="metadata"
                                    onTimeUpdate={(event) => {
                                        if (!seekingRef.current) {
                                            setCurrentTime(
                                                event.currentTarget.currentTime,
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

                                <div className="mt-6">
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
                                        className="w-full accent-blue-600"
                                        aria-label="Position dans la musique"
                                    />
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>{formatTime(currentTime)}</span>
                                        <span>{formatTime(duration)}</span>
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-center gap-7">
                                    <button
                                        onClick={previousTrack}
                                        className="text-2xl hover:text-blue-600"
                                        aria-label="Musique précédente"
                                    >
                                        ⏮
                                    </button>

                                    <button
                                        onClick={togglePlay}
                                        className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-2xl text-white hover:bg-blue-700"
                                        aria-label={
                                            isPlaying ? "Pause" : "Lecture"
                                        }
                                    >
                                        {isPlaying ? "Ⅱ" : "▶"}
                                    </button>

                                    <button
                                        onClick={nextTrack}
                                        className="text-2xl hover:text-blue-600"
                                        aria-label="Musique suivante"
                                    >
                                        ⏭
                                    </button>
                                </div>

                                <div className="mt-6 flex items-center gap-3">
                                    <button
                                        onClick={() =>
                                            setMuted((value) => !value)
                                        }
                                        className="text-xl"
                                        aria-label={
                                            muted
                                                ? "Activer le son"
                                                : "Couper le son"
                                        }
                                    >
                                        {muted || volume === 0 ? "🔇" : "🔊"}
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
                                        className="w-full accent-blue-600"
                                        aria-label="Volume"
                                    />

                                    <button
                                        onClick={() =>
                                            setShowPlaylist((value) => !value)
                                        }
                                        className="text-xl"
                                        aria-label="Afficher ou masquer la playlist"
                                    >
                                        ☷
                                    </button>
                                </div>
                            </div>
                        </section>

                        {showPlaylist && (
                            <section className="rounded-2xl bg-white p-5 shadow-sm">
                                <h2 className="mb-4 text-lg font-bold">
                                    Playlist
                                </h2>

                                <div className="space-y-2">
                                    {musics.map((music, index) => (
                                        <div
                                            key={music.id}
                                            className={`flex items-center gap-2 rounded-lg p-3 ${
                                                index === currentIndex
                                                    ? "bg-blue-50 text-blue-700"
                                                    : "hover:bg-gray-50"
                                            }`}
                                        >
                                            <button
                                                onClick={() =>
                                                    changeTrack(index)
                                                }
                                                className="min-w-0 flex-1 truncate text-left text-sm font-medium"
                                            >
                                                {index + 1}. {music.name}
                                            </button>

                                            <button
                                                onClick={() => {
                                                    changeTrack(index);
                                                    if (index === currentIndex)
                                                        togglePlay();
                                                    else setIsPlaying(true);
                                                }}
                                                className="text-sm"
                                                aria-label={`Lire ${music.name}`}
                                            >
                                                {index === currentIndex &&
                                                isPlaying
                                                    ? "Ⅱ"
                                                    : "▶"}
                                            </button>

                                            <AdminDeleteButton
                                                onDelete={() =>
                                                    deleteMusic(music)
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function AdminDeleteButton({ onDelete }) {
    const { auth } = usePage().props;

    if (!auth?.user?.is_admin) return null;

    return (
        <button
            onClick={onDelete}
            className="rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50"
            aria-label="Supprimer cette musique"
            title="Supprimer"
        >
            ✕
        </button>
    );
}
