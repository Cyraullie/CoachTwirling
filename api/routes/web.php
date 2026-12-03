<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AuthController;

Route::get('/', function () {
    return Inertia::render('Home');
})->middleware('auth');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])
        ->name('login');

    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])
        ->name('logout');
		// Catalogue et suivi des progressions
	Route::get('/catalogue', function () {
		return Inertia::render('Catalogue/Index');
	})->name('catalogue.index');

	Route::get('/catalogue/{groupElementId}', function ($groupElementId) {
		return Inertia::render('Catalogue/Levels', [
			'groupElementId' => $groupElementId,
		]);
	})->name('catalogue.levels');

	Route::get('/catalogue/{groupElementId}/niveau/{levelId}', function ($groupElementId, $levelId) {
		return Inertia::render('Catalogue/Elements', [
			'groupElementId' => $groupElementId,
			'levelId' => $levelId,
		]);
	})->name('catalogue.elements');

	Route::get('/catalogue/{groupElementId}/niveau/{levelId}/element/{elementId}', function ($groupElementId, $levelId, $elementId) {
		return Inertia::render('Catalogue/Variations', [
			'groupElementId' => $groupElementId,
			'levelId' => $levelId,
			'elementId' => $elementId,
		]);
	})->name('catalogue.variations');

    Route::get('/music', function () {
        return Inertia::render('Music');
    })->name('music.index');
	Route::get('/athletes', function () {
		return Inertia::render('Athletes/Index');
	})->name('athletes.index');
	Route::middleware('coach')->group(function () {
		Route::get('/athletes/new', function () {
			return Inertia::render('Athletes/New');
		})->name('athletes.create');
	});

    Route::middleware('admin')->group(function () {
        Route::get('/music/new', function () {
            return Inertia::render('Music/New');
        })->name('music.create');
		Route::get('/admin/users', function () {
			return Inertia::render('Admin/Users');
		})->name('admin.users');
    });
});
