<?php
//app\Console\Commands\BackupQueueData.php
namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use App\Exports\QueueExport;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\Log;

class BackupQueueData extends Command
{
    protected $signature = 'queue:backup-daily';
    protected $description = 'Automatically exports today\'s queue data to an Excel file and resets the queue.';

    public function handle()
    {
        $this->info('Starting automated daily queue backup...');

        $tickets = QueueTicket::with('service')
            ->whereDate('created_at', today())
            ->where('status', '!=', 'reset')
            ->get();

        if ($tickets->isEmpty()) {
            $this->info('No tickets found for today. Skipping backup.');
            return;
        }

        $filename = 'backups/RHU2_Daily_Backup_' . now()->format('Y_m_d') . '.xlsx';
        Excel::store(new QueueExport($tickets), $filename, 'local');

        $this->info("Backup saved successfully to storage/app/{$filename}");

        QueueTicket::whereDate('created_at', today())
            ->whereNotIn('status', ['completed', 'skipped', 'reset'])
            ->update(['status' => 'skipped']);

        $services = ServiceSetting::all();
        foreach ($services as $service) {
            QueueTicket::create([
                'service_id' => $service->id,
                'ticket_number' => 'RESET',
                'status' => 'reset'
            ]);
        }

        Log::info("Automated daily queue backup completed and queue reset.");
        $this->info('Queue reset for tomorrow. Done!');
    }
}
