<?php

namespace App\Http\Controllers;

use App\Models\Device;
use App\Models\DeviceLink;
use App\Models\DeviceTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class DeviceController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'device_type' => ['nullable', Rule::in($this->deviceTypes())],
            'lifecycle_status' => ['nullable', Rule::in($this->statuses())],
            'device_template_id' => ['nullable', 'integer', Rule::exists('device_templates', 'id')->where('user_id', auth()->id())],
            'sort' => ['nullable', Rule::in(['name', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
        ]);

        $inventory = Device::query()->where('user_id', auth()->id());

        $devices = (clone $inventory)
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    foreach (['name', 'hostname', 'vendor', 'model', 'serial_number'] as $column) {
                        $query->orWhere($column, 'like', "%{$search}%");
                    }
                });
            })
            ->when($filters['device_type'] ?? null, fn ($query, $type) => $query->where('device_type', $type))
            ->when($filters['lifecycle_status'] ?? null, fn ($query, $status) => $query->where('lifecycle_status', $status))
            ->when($filters['device_template_id'] ?? null, fn ($query, $templateId) => $query->where('device_template_id', $templateId))
            ->with('template:id,name')
            ->orderBy($filters['sort'] ?? 'created_at', $filters['direction'] ?? 'desc')
            ->paginate(10);

        return Inertia::render('Devices/Index', [
            'devices' => $devices,
            'filters' => $filters,
            // Keep inventory filters focused: only offer values represented in
            // this user's inventory, rather than every supported enum value.
            'deviceTypes' => (clone $inventory)
                ->distinct()
                ->orderBy('device_type')
                ->pluck('device_type')
                ->values()
                ->all(),
            'statuses' => (clone $inventory)
                ->distinct()
                ->orderBy('lifecycle_status')
                ->pluck('lifecycle_status')
                ->values()
                ->all(),
            'templates' => DeviceTemplate::query()
                ->where('user_id', auth()->id())
                ->orderBy('name')
                ->get(['id', 'name']),
            'total' => $inventory->count(),
            'summary' => [
                'active' => (clone $inventory)->where('lifecycle_status', 'active')->count(),
                'maintenance' => (clone $inventory)->where('lifecycle_status', 'maintenance')->count(),
                'deviceTypes' => (clone $inventory)->distinct('device_type')->count('device_type'),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Devices/Create', [
            'deviceTypes' => $this->deviceTypes(),
            'statuses' => $this->statuses(),
            'templates' => DeviceTemplate::query()
                ->where('user_id', auth()->id())
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validated($request);

        $device = Device::create([
            ...$validated,
            'user_id' => auth()->id(),
        ]);

        return redirect()
            ->route('devices.show', $device)
            ->with('success', 'Device berhasil ditambahkan.');
    }

    public function show(Device $device)
    {
        $this->ensureOwner($device);

        // Device details, IP addresses, and interfaces are all managed from
        // one screen to avoid splitting a device's configuration across views.
        return redirect()->route('devices.edit', $device);
    }

    public function edit(Device $device)
    {
        $this->ensureOwner($device);

        return Inertia::render('Devices/Edit', [
            'device' => $device->load(['ipAddresses', 'interfaces']),
            'deviceTypes' => $this->deviceTypes(),
            'statuses' => $this->statuses(),
            'templates' => DeviceTemplate::query()
                ->where('user_id', auth()->id())
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Device $device)
    {
        $this->ensureOwner($device);
        $device->update($this->validated($request));

        return redirect()->route('devices.edit', $device)->with('success', 'Device berhasil diperbarui.');
    }

    public function destroy(Device $device)
    {
        $this->ensureOwner($device);
        DB::transaction(function () use ($device) {
            $interfaceIds = $device->interfaces()->pluck('id');
            DeviceLink::whereIn('source_interface_id', $interfaceIds)->orWhereIn('target_interface_id', $interfaceIds)->delete();
            $device->delete();
        });

        return redirect()->route('devices.index')->with('success', 'Device berhasil dihapus.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'], 'hostname' => ['nullable', 'string', 'max:255'],
            'device_template_id' => ['nullable', 'integer', Rule::exists('device_templates', 'id')->where('user_id', auth()->id())],
            'device_type' => ['required', Rule::in($this->deviceTypes())], 'vendor' => ['nullable', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'], 'serial_number' => ['nullable', 'string', 'max:255'],
            'mac_address' => ['nullable', 'regex:/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/'],
            'lifecycle_status' => ['required', Rule::in($this->statuses())], 'description' => ['nullable', 'string'],
        ]);
    }

    private function ensureOwner(Device $device): void
    {
        abort_unless((int) $device->user_id === (int) auth()->id(), 404);
    }

    private function deviceTypes(): array
    {
        return ['router', 'switch', 'server', 'firewall', 'access_point', 'wireless_controller', 'modem', 'load_balancer', 'pc', 'laptop', 'other'];
    }

    private function statuses(): array
    {
        return ['active', 'inactive', 'maintenance'];
    }
}
