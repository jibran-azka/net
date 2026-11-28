<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // SQL Server rejects `ON DELETE SET NULL` here because devices already
        // cascade to users and templates do too. Ownership is enforced by the
        // request validation instead of a database foreign key.
        if (Schema::hasColumn('devices', 'device_template_id')) {
            return;
        }

        Schema::table('devices', function (Blueprint $table) {
            $table->unsignedBigInteger('device_template_id')
                ->nullable()
                ->after('user_id');
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('devices', 'device_template_id')) {
            return;
        }

        Schema::table('devices', function (Blueprint $table) {
            $table->dropColumn('device_template_id');
        });
    }
};
