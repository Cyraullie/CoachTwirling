<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GroupElementController;
use App\Http\Controllers\LevelController;
use App\Http\Controllers\ElementController;
use App\Http\Controllers\AthleteController;
use App\Http\Controllers\MusicController;
use App\Http\Controllers\VariationController;
use App\Http\Controllers\StateElementController;
use App\Http\Controllers\Admin\UserController as AdminUserController;

Route::middleware('auth:sanctum')->group(function () {

    // Informations de l'utilisateur connecté
    Route::get('/user', function (Request $request) {
        return response()->json([
            'id' => $request->user()->id,
            'name' => $request->user()->name,
            'email' => $request->user()->email,
            'is_admin' => $request->user()->isAdmin(),
            'is_coach' => $request->user()->isCoach(),
        ]);
    });

    // Musiques
    Route::get('/musics', [MusicController::class, 'show_all']);
	Route::get('/musics/{music}/audio', [MusicController::class, 'audio']);
	Route::get('/musics/{music}/image', [MusicController::class, 'image']);

    // Consultations
    Route::get('/group_elements', [GroupElementController::class, 'show_all']);
    Route::get('/athletes', [AthleteController::class, 'show_all']);
	Route::get('/athlete-groups', function () {
		return \App\Models\GroupAthlete::orderBy('name')->get();
	});

    Route::get('/group_elements/{group_elements_id}', [GroupElementController::class, 'show']);

    Route::get('/group_elements/{group_elements_id}/levels', [LevelController::class, 'show_all']);

    Route::get('/group_elements/{group_elements_id}/levels/{levels_id}', [LevelController::class, 'show']);

    Route::get('/group_elements/{group_elements_id}/levels/{levels_id}/elements', [ElementController::class, 'show_all']);

    Route::get('/group_elements/{group_elements_id}/levels/{levels_id}/elements/{elements_id}', [ElementController::class, 'show']);

    Route::get('/group_elements/{group_elements_id}/levels/{levels_id}/elements/{elements_id}/variations', [VariationController::class, 'show_all']);

    // Gestion des athlètes et de leur progression
    Route::middleware('coach')->group(function () {
        Route::post('/newAthlete', [AthleteController::class, 'store']);
        Route::post('/athlete/{id}', [AthleteController::class, 'update']);
        Route::post('/state_element', [StateElementController::class, 'update']);
    });

    // Administration du catalogue
    Route::middleware('admin')->group(function () {
		Route::delete('/athlete/{id}', [AthleteController::class, 'destroy']);
        Route::post('/newGroupElement', [GroupElementController::class, 'store']);
        Route::post('/newLevel', [LevelController::class, 'store']);
        Route::post('/newElement', [ElementController::class, 'store']);
        Route::post('/newVariation', [VariationController::class, 'store']);

        Route::post('/musics', [MusicController::class, 'store']);
        Route::delete('/musics/{music}', [MusicController::class, 'destroy']);
		// Administration des comptes
		Route::get('/users', [AdminUserController::class, 'index']);
		Route::post('/users', [AdminUserController::class, 'store']);
		Route::put('/users/{user}', [AdminUserController::class, 'update']);
		Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
    });
});