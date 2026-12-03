<?php

namespace App\Http\Controllers;

use App\Models\GroupElement;
use App\Models\Level;
use Illuminate\Http\Request;

class LevelController extends Controller
{
    public function show_all(Request $request, $group_elements_id)
    {
        GroupElement::findOrFail($group_elements_id);

        return Level::where('group_element_id', $group_elements_id)->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'group_element_id' => ['required', 'integer', 'exists:group_elements,id'],
        ]);

        Level::create($validated);

        return response('Ok', 200);
    }

    public function show($group_elements_id, $levels_id)
    {
        $groupElement = GroupElement::findOrFail($group_elements_id);

        $level = Level::where('id', $levels_id)
            ->where('group_element_id', $groupElement->id)
            ->firstOrFail();

        return [
            strtoupper($groupElement->name),
            strtoupper($level->name),
        ];
    }
}
