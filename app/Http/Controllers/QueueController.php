<?php
//app\Http\Controllers\QueueController.php
namespace App\Http\Controllers;

use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    public function generateTicket(Request $request)
    {
        $request->validate([
            'service_id' => 'required|exists:service_settings,id',
            'type' => 'required|in:Regular,Priority'
        ]);

        $service = ServiceSetting::findOrFail($request->service_id);

        $ticket = DB::transaction(function () use ($service, $request) {
            $latestTicket = QueueTicket::where('service_id', $service->id)
                ->whereDate('created_at', today())
                ->lockForUpdate()
                ->orderBy('id', 'desc')
                ->first();

            $nextNumber = 1;
            if ($latestTicket) {
                if ($latestTicket->status === 'reset' || $latestTicket->ticket_number === 'RESET') {
                    $nextNumber = 1;
                } else {
                    $parts = explode('-', $latestTicket->ticket_number);
                    if (count($parts) > 1) {
                        $nextNumber = (int) $parts[1] + 1;
                    }
                }
            }

            return QueueTicket::create([
                'service_id' => $service->id,
                'ticket_number' => sprintf("%s-%03d", $service->letter_prefix, $nextNumber),
                'type' => $request->type,
                'status' => 'waiting',
            ]);
        });

        $ticket->department = $service->name;

        $settings = \App\Models\SystemSetting::firstOrCreate(
            ['id' => 1],
            ['kiosk_title' => 'Gerona RHU II']
        );

        \App\Events\QueueUpdated::dispatch();

        return response()->json([
            'success' => true,
            'ticket' => $ticket,
            'settings' => $settings
        ]);
    }

    public function getMonitorData(Request $request)
    {
        $targetDept = $request->query('dept');
        $query = ServiceSetting::where('is_active', true);

        if ($targetDept) {
            $query->where('name', $targetDept);
        }

        $activeServices = $query->get();
        $serviceIds = $activeServices->pluck('id');
        $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);

        $todayTickets = QueueTicket::whereIn('service_id', $serviceIds)
            ->whereDate('created_at', today())
            ->whereIn('status', ['waiting', 'called'])
            ->get()
            ->groupBy('service_id');

        $queues = [];

        foreach ($activeServices as $service) {
            $serviceTickets = $todayTickets->get($service->id, collect());

            $current = $serviceTickets->where('status', 'called')->sortByDesc('updated_at')->first();

            $nextTickets = $serviceTickets->where('status', 'waiting')
                ->sort(function ($a, $b) {
                    if ($a->type === 'Priority' && $b->type !== 'Priority') return -1;
                    if ($a->type !== 'Priority' && $b->type === 'Priority') return 1;
                    return $a->created_at <=> $b->created_at;
                })
                ->take(4)
                ->map(function ($t) {
                    return [
                        'number' => $t->ticket_number,
                        'type' => $t->type
                    ];
                })->values();

            $queues[] = [
                'id' => $service->id,
                'service_name' => $service->name,
                'color_theme' => $service->color_theme,
                'icon_string' => $service->icon_string,
                'current_ticket' => $current ? $current->ticket_number : '---',
                'current_type' => $current ? $current->type : null,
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
