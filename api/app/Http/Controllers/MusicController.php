<?php

namespace App\Http\Controllers;

use App\Models\Music;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MusicController extends Controller
{
    public function show_all(): JsonResponse
    {
        return response()->json(
            Music::query()->orderBy('id')->get()->map(function (Music $music) {
                return [
                    'id' => $music->id,
                    'name' => $music->name,
                    'filename' => $music->filename,
                    'image_filepath' => $music->image_filepath,
                    'audio_url' => Storage::disk('public')->url($music->filename),
                    'image_url' => $music->image_filepath
                        ? Storage::disk('public')->url($music->image_filepath)
                        : null,
                ];
            })
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'music' => ['required', 'file', 'mimes:mp3', 'max:51200'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $audioPath = null;
        $imagePath = null;

        try {
            $audioPath = $request->file('music')->store(
                'musics/audio',
                'public'
            );

            if (!$audioPath) {
                throw new \RuntimeException('Impossible d’enregistrer le fichier audio.');
            }

            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')->store(
                    'musics/images',
                    'public'
                );

                if (!$imagePath) {
                    throw new \RuntimeException('Impossible d’enregistrer l’image.');
                }
            }

            $music = Music::create([
                'name' => $validated['name'],
                'filename' => $audioPath,
                'image_filepath' => $imagePath,
            ]);

            return response()->json([
                'message' => 'Musique ajoutée avec succès.',
                'music' => [
                    'id' => $music->id,
                    'name' => $music->name,
                    'filename' => $music->filename,
                    'image_filepath' => $music->image_filepath,
                    'audio_url' => Storage::disk('public')->url($music->filename),
                    'image_url' => $music->image_filepath
                        ? Storage::disk('public')->url($music->image_filepath)
                        : null,
                ],
            ], 201);
        } catch (\Throwable $exception) {
            if ($audioPath) {
                Storage::disk('public')->delete($audioPath);
            }

            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }

            report($exception);

            return response()->json([
                'message' => 'Une erreur est survenue lors de l’ajout de la musique.',
            ], 500);
        }
    }

    public function destroy(Music $music): JsonResponse
    {
        if ($music->filename) {
            Storage::disk('public')->delete($music->filename);
        }

        if ($music->image_filepath) {
            Storage::disk('public')->delete($music->image_filepath);
        }

        $music->delete();

        return response()->json([
            'message' => 'Musique supprimée avec succès.',
        ]);
    }
}
