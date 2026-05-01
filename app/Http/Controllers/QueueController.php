<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    /**
     * Generate a new ticket for the Kiosk.
     * Protected against race conditions using DB transactions and row locking.
     */
    public function generateTicket(Request $request)
    {
        // Validate the incoming request from the React Kiosk
        $request->validate([
            'department' => 'required|in:laboratory,xray'
        ]);

        $dept = $request->department;
        $prefix = $dept === 'laboratory' ? 'LAB' : 'XRY';

        // Start a database transaction to prevent race conditions
        $ticket = DB::transaction(function () use ($dept, $prefix) {

            // 1. Get the latest ticket for this department today, and LOCK the row.
            // If two people tap the kiosk at the exact same millisecond, the database
            // forces one to wait until the other finishes.
            $latestTicket = QueueTicket::where('department', $dept)
                ->whereDate('created_at', today())
                ->lockForUpdate() // <--- The magic lock
                ->orderBy('id', 'desc')
                ->first();

            // 2. Determine the next number sequence
            if ($latestTicket) {
                // Extract the number part (e.g., '005' from 'LAB-005')
                $parts = explode('-', $latestTicket->ticket_number);
                $lastNumber = isset($parts[1]) ? (int) $parts[1] : 0;
                $nextNumber = $lastNumber + 1;
            } else {
                $nextNumber = 1;
            }

            // 3. Format the new ticket number (e.g., LAB-001)
            $newTicketNumber = sprintf("%s-%03d", $prefix, $nextNumber);

            // 4. Create and save the new ticket
            return QueueTicket::create([
                'department' => $dept,
                'ticket_number' => $newTicketNumber,
                'status' => 'waiting', // initial status
            ]);
        });

        // Return the generated ticket back to the Kiosk UI (to trigger printing)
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
