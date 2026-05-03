<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use App\Models\SystemSetting;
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
            $latestTicket = QueueTicket::where('service_id', $service->id)
                ->whereDate('created_at', today())
                ->lockForUpdate()
                ->orderBy('id', 'desc')
                ->first();

            $nextNumber = $latestTicket ? ((int) explode('-', $latestTicket->ticket_number)[1] + 1) : 1;

            return QueueTicket::create([
                'service_id' => $service->id,
                'ticket_number' => sprintf("%s-%03d", $service->letter_prefix, $nextNumber),
                'status' => 'waiting',
            ]);
        });

        // Attach the department string explicitly for the Electron Printer
        $ticket->department = $service->name;

        // Guarantee settings exist so the printer header isn't undefined
        $settings = \App\Models\SystemSetting::firstOrCreate(
            ['id' => 1],
            ['kiosk_title' => 'Gerona RHU II']
        );

        return response()->json([
            'success' => true,
            'ticket' => $ticket,
            'settings' => $settings
        ]);
    }

    /**
     * Fetch dynamic Monitor Data for Zustand Polling
     */
    public function getMonitorData(Request $request)
    {
        // Check if the URL requested a specific department (e.g., ?dept=Laboratory)
        $targetDept = $request->query('dept');

        $query = ServiceSetting::where('is_active', true);

        if ($targetDept) {
            $query->where('name', $targetDept);
        }

        $activeServices = $query->get();
        $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);
        $queues = [];

        foreach ($activeServices as $service) {
            // FIX: Added whereDate to only fetch TODAY'S called ticket
            $current = QueueTicket::where('service_id', $service->id)
                ->whereDate('created_at', today())
                ->where('status', 'called')
                ->orderBy('updated_at', 'desc')
                ->first();

            // FIX: Added whereDate to only fetch TODAY'S waiting tickets
            $nextTickets = QueueTicket::where('service_id', $service->id)
                ->whereDate('created_at', today())
                ->where('status', 'waiting')
                ->oldest()
                ->take(4)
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

        return response()->json([
            'settings' => $systemSettings,
            'queues' => $queues
        ]);
    }
}
