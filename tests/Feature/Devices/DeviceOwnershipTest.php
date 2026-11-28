<?php

namespace Tests\Feature\Devices;

use App\Models\Device;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DeviceOwnershipTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_cannot_read_or_modify_another_users_device_or_its_resources(): void
    {
        $user = User::factory()->create();
        $foreignDevice = Device::factory()->for(User::factory())->create();
        $foreignIp = $foreignDevice->ipAddresses()->create([
            'address' => '10.20.30.40',
            'role' => 'management',
            'is_primary' => true,
        ]);
        $foreignInterface = $foreignDevice->interfaces()->create([
            'name' => 'eth0',
        ]);

        $this->actingAs($user)
            ->get(route('devices.show', $foreignDevice))
            ->assertNotFound();
        $this->actingAs($user)
            ->get(route('devices.edit', $foreignDevice))
            ->assertNotFound();
        $this->actingAs($user)
            ->put(route('devices.update', $foreignDevice), [])
            ->assertNotFound();
        $this->actingAs($user)
            ->delete(route('devices.destroy', $foreignDevice))
            ->assertNotFound();

        $this->actingAs($user)
            ->post(route('devices.ip-addresses.store', $foreignDevice), [
                'address' => '10.20.30.41',
                'role' => 'management',
                'is_primary' => false,
            ])
            ->assertNotFound();
        $this->actingAs($user)
            ->delete(route('devices.ip-addresses.destroy', [$foreignDevice, $foreignIp]))
            ->assertNotFound();
        $this->actingAs($user)
            ->post(route('devices.interfaces.store', $foreignDevice), ['name' => 'eth1'])
            ->assertNotFound();
        $this->actingAs($user)
            ->delete(route('devices.interfaces.destroy', [$foreignDevice, $foreignInterface]))
            ->assertNotFound();

        $this->actingAs($user)
            ->get(route('monitoring.show', $foreignDevice))
            ->assertNotFound();
        $this->actingAs($user)
            ->put(route('monitoring.update', $foreignDevice), [
                'enabled' => true,
                'interval_seconds' => 60,
                'timeout_seconds' => 2,
                'packet_count' => 4,
            ])
            ->assertNotFound();
        $this->actingAs($user)
            ->put(route('topology.positions.save'), [
                'device_id' => $foreignDevice->id,
                'position_x' => 100,
                'position_y' => 100,
            ])
            ->assertNotFound();
    }
}
