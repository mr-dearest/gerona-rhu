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
            $table->string('department'); // 'laboratory' or 'xray'
            $table->string('status')->default('waiting'); // 'waiting', 'called', 'completed'
            $table->timestamps(); // We will use created_at to filter the daily queue
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('queue_tickets');
    }
};
