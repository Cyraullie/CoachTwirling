<?php

namespace App\Http\Controllers;

use App\Models\Element;
use App\Models\GroupElement;
use App\Models\Level;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ElementController extends Controller
{
    public function show_all(Request $request, $group_elements_id, $levels_id)
    {
        GroupElement::findOrFail($group_elements_id);

        Level::where('id', $levels_id)
            ->where('group_element_id', $group_elements_id)
            ->firstOrFail();

        return Element::where('level_id', $levels_id)->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'level_id' => ['required', 'integer', 'exists:levels,id'],
            'link' => ['nullable', 'url', 'max:2048'],
        ]);

        $element = new Element();
        $element->name = $validated['name'];
        $element->level_id = $validated['level_id'];
        $element->link = $validated['link'] ?? null;
        $element->save();

        return response('Ok', 200);
    }
}
