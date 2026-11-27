<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LocaleController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $locale = $request->validate([
            'locale' => ['required', 'string', Rule::in(['en', 'id'])],
        ])['locale'];

        if ($request->user()) {
            $request->user()->forceFill(['locale' => $locale])->save();
        }

        app()->setLocale($locale);

        return back()->withCookie(cookie('locale', $locale, 60 * 24 * 365));
    }
}
