<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    public function generateTicket(Request $request)
    {
        $request->validate([
            'department' => 'required|in:laboratory,xray'
        ]);

        $dept = $request->department;
        $prefix = $dept === 'laboratory' ? 'LAB' : 'XRY';

        // Start a database transaction
        $ticket = DB::transaction(function () use ($dept, $prefix) {

            // 1. Get the latest ticket for this department today, and LOCK the rows for update.
            // This forces any simultaneous requests to wait in line here until this transaction finishes.
            $latestTicket = QueueTicket::where('department', $dept)
                ->whereDate('created_at', today())
                ->lockForUpdate() // <--- THIS IS THE MAGIC FIX
                ->orderBy('id', 'desc')
                ->first();

            // 2. Determine the next number
            if ($latestTicket) {
                // Extract the number part (e.g., '005' from 'LAB-005') and increment
                $lastNumber = (int) substr($latestTicket->ticket_number, 4);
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

        // Return the generated ticket to the Kiosk frontend
        return response()->json([
            'success' => true,
            'ticket' => $ticket
        ]);
    }
    /**
     * Fetch the Current and Next tickets for both Lab and X-Ray.
     */
    public function getMonitorData()
    {
        // --- LABORATORY ---
        $labCurrent = QueueTicket::where('service_type', 'Laboratory')
            ->where('status', 'called')
            ->orderBy('updated_at', 'desc')
            ->first();

        $labNext = QueueTicket::where('service_type', 'Laboratory')
            ->where('status', 'waiting')
            ->orderBy('created_at', 'asc')
            ->first();

        // --- X-RAY ---
        $xrayCurrent = QueueTicket::where('service_type', 'X-Ray')
            ->where('status', 'called')
            ->orderBy('updated_at', 'desc')
            ->first();

        $xrayNext = QueueTicket::where('service_type', 'X-Ray')
            ->where('status', 'waiting')
            ->orderBy('created_at', 'asc')
            ->first();

        // Return the combined data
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
