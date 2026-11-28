<?php

namespace Database\Factories;

use App\Models\DeviceTemplate;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<DeviceTemplate> */
class DeviceTemplateFactory extends Factory
{
    protected $model = DeviceTemplate::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->unique()->words(3, true),
            'device_type' => 'switch',
            'lifecycle_status' => 'active',
        ];
    }
}
