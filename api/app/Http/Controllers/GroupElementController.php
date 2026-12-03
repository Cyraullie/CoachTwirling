<?php

namespace App\Http\Controllers;

use App\Models\GroupElement;
use Illuminate\Http\Request;

class GroupElementController extends Controller
{
    public function show_all()
    {
        return GroupElement::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        GroupElement::create($validated);

        return response('Ok', 200);
    }

    public function show($group_elements_id)
    {
        $groupElement = GroupElement::findOrFail($group_elements_id);

        return strtoupper($groupElement->name);
    }
}
