<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_settings', function (Blueprint $table) {
            $table->id();
            // The display name (e.g., "Laboratory", "X-Ray")
            $table->string('name')->unique();
            // The prefix for the ticket (e.g., 'L' for L-001, 'X' for X-001)
            $table->char('letter_prefix', 1)->unique();
            // Stores the Iconify string (e.g., 'solar:test-tube-bold')
            $table->string('icon_string')->default('solar:health-bold');
            // Stores the Tailwind color class (e.g., 'bg-blue-900')
            $table->string('color_theme')->default('bg-slate-900');
            // Determines if the service is open for the day
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_settings');
    }
};
