<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use Illuminate\Http\Request;
use Carbon\Carbon;

class QueueController extends Controller
{
    public function generateTicket(Request $request)
    {
        $validated = $request->validate([
            'department' => 'required|in:laboratory,xray'
        ]);

        $department = $validated['department'];
        $prefix = $department === 'laboratory' ? 'LAB-' : 'XRY-';

        // Count only today's tickets so it naturally resets at midnight
        $todayCount = QueueTicket::where('department', $department)
            ->whereDate('created_at', Carbon::today())
            ->count();

        // Format the number to be 3 digits (e.g., 001, 002)
        $nextNumber = str_pad($todayCount + 1, 3, '0', STR_PAD_LEFT);
        $ticketNumber = $prefix . $nextNumber;

        $ticket = QueueTicket::create([
            'ticket_number' => $ticketNumber,
            'department' => $department,
            'status' => 'waiting'
        ]);

        return response()->json([
            'success' => true,
            'ticket' => $ticket,
            'message' => "Ticket {$ticketNumber} generated!"
        ]);
    }
}
