<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_store_a_landing_page_language_preference(): void
    {
        $this->from('/')
            ->patch(route('locale.update'), ['locale' => 'id'])
            ->assertRedirect('/')
            ->assertCookie('locale', 'id');
    }

    public function test_authenticated_user_language_preference_is_saved(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from('/settings/language')
            ->patch(route('locale.update'), ['locale' => 'id'])
            ->assertRedirect('/settings/language');

        $this->assertSame('id', $user->fresh()->locale);
    }

    public function test_unverified_user_can_open_language_settings(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)
            ->get(route('language.edit'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('settings/language'));
    }

    public function test_invalid_language_is_rejected(): void
    {
        $this->patch(route('locale.update'), ['locale' => 'fr'])
            ->assertSessionHasErrors('locale');
    }
}
