<?php
//database\migrations\2026_05_03_161404_add_indexes_to_queue_tickets_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up(): void
    {
        Schema::table('queue_tickets', function (Blueprint $table) {

            $table->index('status');
            $table->index('created_at');
            $table->index('service_id');

            $table->index(['service_id', 'status', 'created_at'], 'kiosk_monitor_optimization_index');
        });
    }

    public function down(): void
    {
        Schema::table('queue_tickets', function (Blueprint $table) {
            $table->dropIndex('queue_tickets_status_index');
            $table->dropIndex('queue_tickets_created_at_index');
            $table->dropIndex('queue_tickets_service_id_index');
            $table->dropIndex('kiosk_monitor_optimization_index');
        });
    }
};
