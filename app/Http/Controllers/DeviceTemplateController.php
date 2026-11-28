<?php

namespace App\Http\Controllers;

use App\Models\DeviceTemplate;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DeviceTemplateController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('device_templates')->where('user_id', $request->user()->id)],
        ]);

        DeviceTemplate::create([
            ...$data,
            'user_id' => $request->user()->id,
            'device_type' => 'other',
            'location' => $data['name'],
            'lifecycle_status' => 'active',
        ]);

        return back()->with('success', 'Device template created.');
    }
}
