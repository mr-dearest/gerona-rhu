<?php
//app\Http\Controllers\AuditLogController.php
namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function export()
    {
        $logs = AuditLog::with('user')->latest()->get();
        $filename = 'RHU_Audit_Logs_' . now()->format('Y_m_d_His') . '.csv';

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $callback = function () use ($logs) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Timestamp', 'User', 'Action', 'Details']);

            foreach ($logs as $log) {
                fputcsv($file, [
                    $log->created_at->format('Y-m-d H:i:s'),
                    $log->user ? $log->user->name : 'Deleted User',
                    $log->action,
                    $log->details
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function flush()
    {
        AuditLog::truncate();
        return back()->with('success', 'All system audit logs have been successfully cleared.');
    }
}
