<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Retired devices are treated as inactive now that retirement is no
     * longer a lifecycle state offered by the application.
     */
    public function up(): void
    {
        DB::table('devices')
            ->where('lifecycle_status', 'retired')
            ->update(['lifecycle_status' => 'inactive']);
    }

    public function down(): void
    {
        // The original retired records cannot be distinguished from inactive
        // records after the forward migration, so this is intentionally a no-op.
    }
};
