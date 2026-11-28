<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DeviceController;
use App\Http\Controllers\DeviceInterfaceController;
use App\Http\Controllers\DeviceTemplateController;
use App\Http\Controllers\IpAddressController;
use App\Http\Controllers\NetworkTopologyController;
use App\Http\Controllers\NetworkMonitoringController;
use App\Http\Controllers\AlertController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::patch('/locale', [LocaleController::class, 'update'])->name('locale.update');

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/network-monitoring', [NetworkMonitoringController::class, 'index'])->name('monitoring.index');
    Route::get('/alerts', [AlertController::class, 'index'])->name('alerts.index');
    Route::patch('/alerts/{alert}/acknowledge', [AlertController::class, 'acknowledge'])->name('alerts.acknowledge');
    Route::patch('/alerts/{alert}/resolve', [AlertController::class, 'resolve'])->name('alerts.resolve');
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'read'])->name('notifications.read');
    Route::patch('/notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::get('/network-monitoring/{device}', [NetworkMonitoringController::class, 'show'])->name('monitoring.show');
    Route::put('/network-monitoring/{device}', [NetworkMonitoringController::class, 'update'])->name('monitoring.update');
    Route::get('/network-topology', [NetworkTopologyController::class, 'index'])->name('topology.index');
    Route::post('/network-topology/links', [NetworkTopologyController::class, 'storeLink'])->name('topology.links.store');
    Route::put('/network-topology/links/{link}', [NetworkTopologyController::class, 'updateLink'])->name('topology.links.update');
    Route::delete('/network-topology/links/{link}', [NetworkTopologyController::class, 'destroyLink'])->name('topology.links.destroy');
    Route::put('/network-topology/positions', [NetworkTopologyController::class, 'savePosition'])->name('topology.positions.save');
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/devices', [DeviceController::class, 'index'])
        ->name('devices.index');

    Route::post('/devices', [DeviceController::class, 'store'])
        ->name('devices.store');

    Route::get('/devices/create', [DeviceController::class, 'create'])
        ->name('devices.create');
    Route::post('/device-templates', [DeviceTemplateController::class, 'store'])->name('device-templates.store');
    Route::get('/devices/{device}', [DeviceController::class, 'show'])
        ->name('devices.show');
    Route::get('/devices/{device}/edit', [DeviceController::class, 'edit'])->name('devices.edit');
    Route::put('/devices/{device}', [DeviceController::class, 'update'])->name('devices.update');
    Route::delete('/devices/{device}', [DeviceController::class, 'destroy'])->name('devices.destroy');

    Route::post('/devices/{device}/ip-addresses', [IpAddressController::class, 'store'])->name('devices.ip-addresses.store');
    Route::put('/devices/{device}/ip-addresses/{ipAddress}', [IpAddressController::class, 'update'])->name('devices.ip-addresses.update');
    Route::delete('/devices/{device}/ip-addresses/{ipAddress}', [IpAddressController::class, 'destroy'])->name('devices.ip-addresses.destroy');
    Route::patch('/devices/{device}/ip-addresses/{ipAddress}/primary', [IpAddressController::class, 'setPrimary'])->name('devices.ip-addresses.primary');

    Route::post('/devices/{device}/interfaces', [DeviceInterfaceController::class, 'store'])->name('devices.interfaces.store');
    Route::put('/devices/{device}/interfaces/{interface}', [DeviceInterfaceController::class, 'update'])->name('devices.interfaces.update');
    Route::delete('/devices/{device}/interfaces/{interface}', [DeviceInterfaceController::class, 'destroy'])->name('devices.interfaces.destroy');
});

require __DIR__.'/settings.php';
