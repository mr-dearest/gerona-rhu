<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use Illuminate\Http\Request;
use App\Models\ServiceSetting;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    /**
     * Generate a new ticket for the Kiosk.
     * Protected against race conditions using DB transactions and row locking.
     */
    public function generateTicket(Request $request)
    {
        // Validate against the database dynamically
        $request->validate([
            'service_id' => 'required|exists:service_settings,id'
        ]);

        $service = ServiceSetting::findOrFail($request->service_id);

        // Start a database transaction to prevent race conditions
        $ticket = DB::transaction(function () use ($service) {

            $latestTicket = QueueTicket::where('department', $service->name)
                ->whereDate('created_at', today())
                ->lockForUpdate() // <--- The magic lock
                ->orderBy('id', 'desc')
                ->first();

            // Determine the next number sequence
            if ($latestTicket) {
                $parts = explode('-', $latestTicket->ticket_number);
                $lastNumber = isset($parts[1]) ? (int) $parts[1] : 0;
                $nextNumber = $lastNumber + 1;
            } else {
                $nextNumber = 1;
            }

            // Format dynamically (e.g., L-001, X-001, C-001)
            $newTicketNumber = sprintf("%s-%03d", $service->letter_prefix, $nextNumber);

            // Create and save the new ticket
            return QueueTicket::create([
                'department' => $service->name,
                'ticket_number' => $newTicketNumber,
                'status' => 'waiting',
            ]);
        });

        return response()->json([
            'success' => true,
            'ticket' => $ticket
        ]);
    }

    /**
     * Fetch the Current and Next tickets for both Lab and X-Ray.
     * Used by the React Monitor polling interval.
     */
    public function getMonitorData()
    {
        // --- LABORATORY ---
        $labCurrent = QueueTicket::where('department', 'laboratory')
            ->where('status', 'called')
            ->orderBy('updated_at', 'desc')
            ->first();

        $labNext = QueueTicket::where('department', 'laboratory')
            ->where('status', 'waiting')
            ->oldest()
            ->first();

        // --- X-RAY ---
        $xrayCurrent = QueueTicket::where('department', 'xray')
            ->where('status', 'called')
            ->orderBy('updated_at', 'desc')
            ->first();

        $xrayNext = QueueTicket::where('department', 'xray')
            ->where('status', 'waiting')
            ->oldest()
            ->first();

        // Return the combined data for the Monitor's split screen
        return response()->json([
            'lab' => [
                'current' => $labCurrent ? $labCurrent->ticket_number : '---',
                'next'    => $labNext ? $labNext->ticket_number : '---',
            ],
            'xray' => [
                'current' => $xrayCurrent ? $xrayCurrent->ticket_number : '---',
                'next'    => $xrayNext ? $xrayNext->ticket_number : '---',
            ]
        ]);
    }
}
