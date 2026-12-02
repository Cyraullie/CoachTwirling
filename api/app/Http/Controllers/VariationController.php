<?php

namespace App\Http\Controllers;

use App\Models\Athlete;
use App\Models\Element;
use App\Models\GroupAthlete;
use App\Models\GroupElement;
use App\Models\Level;
use App\Models\Variation;
use Illuminate\Http\Request;

class VariationController extends Controller
{
    public function show_all(Request $request, $group_elements_id, $levels_id, $elements_id)
    {
        GroupElement::findOrFail($group_elements_id);

        Level::where('id', $levels_id)
            ->where('group_element_id', $group_elements_id)
            ->firstOrFail();

        $element = Element::where('id', $elements_id)
            ->where('level_id', $levels_id)
            ->firstOrFail();

        return [
            Variation::where('element_id', $element->id)->get(),
            Athlete::with('stateElements')->get(),
            GroupAthlete::all(),
            $element,
        ];
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'element_id' => ['required', 'integer', 'exists:elements,id'],
        ]);

        Variation::create($validated);

        return response('Ok', 200);
    }
}
