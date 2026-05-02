<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('queue_tickets', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_number'); // e.g., LAB-001 or XRY-001

            // Replaced 'department' string with relational foreign key
            $table->foreignId('service_id')->constrained('service_settings')->cascadeOnDelete();

            $table->string('status')->default('waiting'); // 'waiting', 'called', 'completed', 'skipped'
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('queue_tickets');
    }
};
