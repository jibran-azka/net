<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeviceTemplate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'device_type',
        'vendor',
        'model',
        'location',
        'lifecycle_status',
        'description',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
