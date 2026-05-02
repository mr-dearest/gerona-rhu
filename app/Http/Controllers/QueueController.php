<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use App\Models\SystemSetting; // <--- Make sure this is imported
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    /**
     * Generate a new ticket for the Kiosk.
     */
    public function generateTicket(Request $request)
    {
        $request->validate([
            'service_id' => 'required|exists:service_settings,id'
        ]);

        $service = ServiceSetting::findOrFail($request->service_id);

        $ticket = DB::transaction(function () use ($service) {
            $latestTicket = QueueTicket::where('department', $service->name)
                ->whereDate('created_at', today())
                ->lockForUpdate()
                ->orderBy('id', 'desc')
                ->first();

            if ($latestTicket) {
                $parts = explode('-', $latestTicket->ticket_number);
                $lastNumber = isset($parts[1]) ? (int) $parts[1] : 0;
                $nextNumber = $lastNumber + 1;
            } else {
                $nextNumber = 1;
            }

            $newTicketNumber = sprintf("%s-%03d", $service->letter_prefix, $nextNumber);

            return QueueTicket::create([
                'department' => $service->name,
                'ticket_number' => $newTicketNumber,
                'status' => 'waiting',
            ]);
        });

        // Update the return in generateTicket method
        return response()->json([
            'success' => true,
            'ticket' => $ticket,
            // Pass the kiosk title from settings to the frontend
            'settings' => \App\Models\SystemSetting::first(['kiosk_title'])
        ]);
    }

    /**
     * Fetch dynamic Monitor Data for Zustand Polling
     */
    public function getMonitorData()
    {
        // 1. Fetch active services
        $activeServices = ServiceSetting::where('is_active', true)->get();

        // 2. Fetch global text/logo settings
        $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);

        // 3. FIX 2: Initialize queues as an empty array
        $queues = [];

        foreach ($activeServices as $service) {
            // Get the currently called ticket (most recently updated)
            $current = QueueTicket::where('department', $service->name)
                ->where('status', 'called')
                ->orderBy('updated_at', 'desc')
                ->first();

            // Get the next 5 waiting tickets
            $nextTickets = QueueTicket::where('department', $service->name)
                ->where('status', 'waiting')
                ->oldest()
                ->take(5)
                ->pluck('ticket_number');

            $queues[] = [
                'id' => $service->id,
                'service_name' => $service->name,
                'color_theme' => $service->color_theme,
                'icon_string' => $service->icon_string,
                'current_ticket' => $current ? $current->ticket_number : '---',
                'last_updated' => $current ? $current->updated_at->timestamp : null,
                'next_tickets' => $nextTickets
            ];
        }

        // Return the nested structure required by the Zustand store
        return response()->json([
            'settings' => $systemSettings,
            'queues' => $queues
        ]);
    }
}
