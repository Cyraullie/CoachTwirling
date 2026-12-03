<?php

namespace App\Http\Controllers;

use App\Models\Athlete;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AthleteController extends Controller
{
	public function show_all()
	{
		return Athlete::with([
			'groupAthlete1',
			'groupAthlete2',
		])->orderBy('firstname')->get();
	}

    public function store(Request $request)
    {
        $validated = $request->validate([
            'firstname' => ['required', 'string', 'max:255'],
            'group1' => ['nullable', 'integer', 'exists:group_athletes,id'],
            'group2' => ['nullable', 'integer', 'exists:group_athletes,id'],
        ]);

        $athlete = new Athlete();
        $athlete->firstname = $validated['firstname'];
        $athlete->group_athlete_id1 = $validated['group1'] ?? null;
        $athlete->group_athlete_id2 = $validated['group2'] ?? null;
        $athlete->save();

        return response('Ok', 200);
    }

    public function update(Request $request, $id)
    {
		$rules = [
			'firstname' => ['sometimes', 'required', 'string', 'max:255'],
		];

		foreach (['group1', 'group2'] as $group) {
			$rules[$group] = ['sometimes', 'nullable'];

			if (in_array($request->input($group), ['vide', 'aucun'], true)) {
				$rules[$group][] = Rule::in(['vide', 'aucun']);
			} else {
				$rules[$group][] = 'integer';
				$rules[$group][] = 'exists:group_athletes,id';
			}
		}

		$validated = $request->validate($rules);

        $athlete = Athlete::findOrFail($id);

        if (array_key_exists('firstname', $validated)) {
            $athlete->firstname = $validated['firstname'];
        }

        foreach (['group1', 'group2'] as $group) {
            if (!array_key_exists($group, $validated) || $validated[$group] === 'vide') {
                continue;
            }

            $column = $group === 'group1'
                ? 'group_athlete_id1'
                : 'group_athlete_id2';

            $athlete->$column = $validated[$group] === 'aucun'
                ? null
                : $validated[$group];
        }

        $athlete->save();

        return response('Ok', 200);
    }

	public function destroy($id)
	{
		$athlete = Athlete::findOrFail($id);

		\Illuminate\Support\Facades\DB::transaction(function () use ($athlete) {
			$athlete->stateElements()->delete();
			$athlete->delete();
		});

		return response()->json([
			'message' => 'Athlète supprimé avec succès.',
		]);
	}
}
