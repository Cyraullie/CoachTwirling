<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function index()
    {
        return User::query()
            ->select('id', 'name', 'email', 'is_coach', 'is_admin')
            ->orderBy('name')
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12'],
            'is_coach' => ['required', 'boolean'],
            'is_admin' => ['required', 'boolean'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $user->is_coach = $validated['is_coach'];
        $user->is_admin = $validated['is_admin'];
        $user->save();

        return response()->json([
            'message' => 'Compte créé avec succès.',
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'is_coach' => ['required', 'boolean'],
            'is_admin' => ['required', 'boolean'],
        ]);

        if ($user->is_admin && !$validated['is_admin']) {
            $adminCount = User::where('is_admin', true)->count();

            if ($adminCount <= 1) {
                throw ValidationException::withMessages([
                    'is_admin' => 'Impossible de retirer les droits du dernier administrateur.',
                ]);
            }
        }

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->is_coach = $validated['is_coach'];
        $user->is_admin = $validated['is_admin'];
        $user->save();

        return response()->json([
            'message' => 'Compte modifié avec succès.',
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            throw ValidationException::withMessages([
                'user' => 'Tu ne peux pas supprimer ton propre compte.',
            ]);
        }

        if ($user->is_admin) {
            $adminCount = User::where('is_admin', true)->count();

            if ($adminCount <= 1) {
                throw ValidationException::withMessages([
                    'user' => 'Impossible de supprimer le dernier administrateur.',
                ]);
            }
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => 'Compte supprimé avec succès.',
        ]);
    }
}
