<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\StateElement;

class StateElementController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate([
            'variation_id' => ['required', 'integer', 'exists:variations,id'],
            'athlete_id' => ['required', 'integer', 'exists:athletes,id'],
            'state' => ['required', 'string', 'in:PC,C,R,V'],
        ]);

        $stateElement = StateElement::firstOrNew([
            'variation_id' => $validated['variation_id'],
            'athlete_id' => $validated['athlete_id'],
        ]);

        $stateElement->state = $validated['state'];
        $stateElement->save();

        return response('Ok', 200);
    }
}
