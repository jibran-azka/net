<?php

namespace Tests\Feature\Devices;

use App\Models\Device;
use App\Models\DeviceTemplate;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DeviceInventoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_and_view_only_their_devices(): void
    {
        $user = User::factory()->create();
        $otherDevice = Device::factory()->for(User::factory())->create();

        $this->actingAs($user)->post(route('devices.store'), [
            'name' => 'Office Laptop', 'device_type' => 'laptop', 'lifecycle_status' => 'active',
        ])->assertRedirect();

        $this->assertDatabaseHas('devices', ['name' => 'Office Laptop', 'device_type' => 'laptop', 'user_id' => $user->id]);
        $this->actingAs($user)->get(route('devices.show', $otherDevice))->assertNotFound();
    }

    public function test_ip_addresses_are_unique_per_device_and_primary_is_consistent(): void
    {
        $user = User::factory()->create();
        $device = Device::factory()->for($user)->create();
        $this->actingAs($user)->post(route('devices.ip-addresses.store', $device), ['address' => '10.0.0.1', 'role' => 'management', 'is_primary' => true])->assertSessionHasNoErrors();
        $this->actingAs($user)->post(route('devices.ip-addresses.store', $device), ['address' => '10.0.0.2', 'role' => 'lan', 'is_primary' => true])->assertSessionHasNoErrors();
        $this->assertDatabaseCount('ip_addresses', 2);
        $this->assertDatabaseHas('ip_addresses', ['device_id' => $device->id, 'address' => '10.0.0.1', 'is_primary' => false]);
        $this->assertSame(1, $device->ipAddresses()->where('is_primary', true)->count());
        $this->actingAs($user)->post(route('devices.ip-addresses.store', $device), ['address' => '10.0.0.2', 'role' => 'lan', 'is_primary' => false])->assertSessionHasErrors('address');
    }

    public function test_inventory_filters_only_offer_the_users_existing_types_and_statuses(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        Device::factory()->for($user)->create([
            'device_type' => 'router',
            'lifecycle_status' => 'active',
        ]);
        Device::factory()->for($user)->create([
            'device_type' => 'switch',
            'lifecycle_status' => 'maintenance',
        ]);
        Device::factory()->for($otherUser)->create([
            'device_type' => 'firewall',
            'lifecycle_status' => 'inactive',
        ]);

        $this->actingAs($user)
            ->get(route('devices.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Devices/Index')
                ->where('deviceTypes', ['router', 'switch'])
                ->where('statuses', ['active', 'maintenance']));
    }

    public function test_inventory_can_be_filtered_by_template(): void
    {
        $user = User::factory()->create();
        $template = \App\Models\DeviceTemplate::factory()->for($user)->create();
        Device::factory()->for($user)->create(['device_template_id' => $template->id]);
        Device::factory()->for($user)->create();

        $this->actingAs($user)
            ->get(route('devices.index', ['device_template_id' => $template->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('devices.data', 1)
                ->where('devices.data.0.device_template_id', $template->id));
    }

    public function test_user_can_create_a_device_template_and_only_sees_their_own_templates_when_adding_a_device(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $this->actingAs($user)
            ->post(route('device-templates.store'), [
                'name' => 'Jakarta Branch Switch',
            ])
            ->assertRedirect();

        DeviceTemplate::factory()->create([
            'user_id' => $otherUser->id,
            'name' => 'Other user template',
        ]);

        $this->actingAs($user)
            ->get(route('devices.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Devices/Create')
                ->has('templates', 1)
                ->where('templates.0.name', 'Jakarta Branch Switch'));
    }
}
