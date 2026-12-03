<?php

namespace App\Http\Controllers;

use App\Models\Music;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MusicController extends Controller
{
	public function show_all(): JsonResponse
	{
		return response()->json(
			Music::query()->orderBy('id')->get()->map(function (Music $music) {
				return [
					'id' => $music->id,
					'name' => $music->name,
					'audio_url' => url("/api/musics/{$music->id}/audio"),
					'image_url' => $music->image_filepath
						? url("/api/musics/{$music->id}/image")
						: null,
				];
			})
		);
	}

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
			'name' => ['required', 'string', 'max:255'],
			'music' => [
				'required',
				'file',
				'mimes:mp3',
				'mimetypes:audio/mpeg,audio/mp3,audio/x-mpeg',
				'max:51200',
			],
			'image' => [
				'nullable',
				'image',
				'mimes:jpg,jpeg,png,webp',
				'max:5120',
			],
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
					'audio_url' => url("/api/musics/{$music->id}/audio"),
					'image_url' => $music->image_filepath
						? url("/api/musics/{$music->id}/image")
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
		$this->deleteMusicFile($music->filename, 'musics/audio');
		$this->deleteMusicFile($music->image_filepath, 'musics/images');

		$music->delete();

		return response()->json([
			'message' => 'Musique supprimée avec succès.',
		]);
	}

	private function deleteMusicFile(?string $path, string $directory): void
	{
		if (!$path || !str_starts_with($path, $directory . '/')) {
			return;
		}

		$filename = substr($path, strlen($directory) + 1);

		if (
			$filename === ''
			|| $filename !== basename($filename)
			|| str_contains($filename, '\\')
		) {
			return;
		}

		Storage::disk('public')->delete($path);
	}
	public function audio(Music $music)
	{
		return $this->privateFile($music->filename, 'musics/audio');
	}

	public function image(Music $music)
	{
		return $this->privateFile($music->image_filepath, 'musics/images');
	}

	private function privateFile(?string $path, string $directory)
	{
		if (!$path || !str_starts_with($path, $directory . '/')) {
			abort(404);
		}

		$filename = substr($path, strlen($directory) + 1);

		if (
			$filename === ''
			|| $filename !== basename($filename)
			|| str_contains($filename, '\\')
		) {
			abort(404);
		}

		$disk = Storage::disk('public');

		if (!$disk->exists($path)) {
			abort(404);
		}

		$fullPath = $disk->path($path);

		if (!is_file($fullPath) || !is_readable($fullPath)) {
			abort(404);
		}

		$mime = $directory === 'musics/images'
			? mime_content_type($fullPath)
			: 'audio/mpeg';

		if (
			$directory === 'musics/images'
			&& !in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)
		) {
			abort(404);
		}

		return response()->file($fullPath, [
			'Content-Type' => $mime,
			'Cache-Control' => 'private, no-store',
			'X-Content-Type-Options' => 'nosniff',
		]);
	}
}