<?php
//app\Http\Controllers\AdminController.php
namespace App\Http\Controllers;

use Maatwebsite\Excel\Facades\Excel;
use App\Exports\QueueExport;
use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class AdminController extends Controller
{
    public function index()
    {
        $services = ServiceSetting::all();
        $settings = $services->keyBy('name');

        $todayTickets = QueueTicket::whereDate('created_at', today())
            ->whereIn('status', ['waiting', 'called'])
            ->get()
            ->groupBy('service_id');

        $queues = [];
        foreach ($services as $service) {
            $key = strtolower(str_replace([' ', '-'], '', $service->name));
            $serviceTickets = $todayTickets->get($service->id, collect());

            $queues[$key] = [
                'current' => $serviceTickets->where('status', 'called')->sortByDesc('updated_at')->first(),
                'next' => $serviceTickets->where('status', 'waiting')->sortBy('created_at')->first(),
                'waitingCount' => $serviceTickets->where('status', 'waiting')->count()
            ];
        }

        return Inertia::render('Dashboard', [
            'settings' => $settings,
            'queues' => $queues
        ]);
    }

    public function queueControl(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $services = ServiceSetting::where('is_active', true)->get();
        } else {
            $services = ServiceSetting::where('is_active', true)
                ->where('name', $user->department)
                ->get();
        }

        $serviceIds = $services->pluck('id');

        $tickets = QueueTicket::with('service')
            ->whereDate('created_at', today())
            ->whereIn('status', ['waiting', 'called'])
            ->whereIn('service_id', $serviceIds)
            ->orderBy('id', 'asc')
            ->get()
            ->map(function ($ticket) {
                $ticket->department = $ticket->service->name ?? 'Unknown';
                return $ticket;
            });

        return Inertia::render('QueueControl', [
            'services' => $services,
            'tickets' => $tickets
        ]);
    }

    public function callNext(Request $request)
    {
        $request->validate([
            'service_name' => 'required|string|exists:service_settings,name'
        ]);

        $user = $request->user();

        if ($user->role !== 'admin' && $user->department !== $request->service_name) {
            abort(403, 'Unauthorized action for this department.');
        }

        $service = ServiceSetting::where('name', $request->service_name)->firstOrFail();

        $current = QueueTicket::where('service_id', $service->id)
            ->where('status', 'called')
            ->first();

        if ($current) {
            return back()->withErrors(['error' => 'Please complete or skip the current patient first.']);
        }

        DB::transaction(function () use ($service, &$nextTicket) {

            $nextTicket = QueueTicket::where('service_id', $service->id)
                ->whereDate('created_at', today())
                ->where('status', 'waiting')
                ->lockForUpdate()
                ->orderByRaw("CASE WHEN type = 'Priority' THEN 1 ELSE 2 END")
                ->orderBy('created_at', 'asc')
                ->first();

            if ($nextTicket) {
                $nextTicket->update(['status' => 'called', 'updated_at' => now()]);
            }
        });

        \App\Events\QueueUpdated::dispatch();

        if (isset($nextTicket) && $nextTicket) {
            \App\Models\AuditLog::record('CALLED PATIENT', "Called ticket {$nextTicket->ticket_number} for {$service->name}");
        }

        return back()->with('success', "Next patient called.");
    }

    public function callSpecific(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);

        $ticket = QueueTicket::with('service')->findOrFail($request->id);
        $user = $request->user();

        if ($user->role !== 'admin' && $user->department !== $ticket->service->name) {
            abort(403, 'Unauthorized action for this department.');
        }

        $current = QueueTicket::where('service_id', $ticket->service_id)
            ->where('status', 'called')
            ->first();

        if ($current) {
            return back()->withErrors(['error' => 'Please complete or skip the current patient first.']);
        }

        DB::transaction(function () use ($ticket) {
            QueueTicket::where('id', $ticket->id)
                ->lockForUpdate()
                ->update(['status' => 'called', 'updated_at' => now()]);
        });

        \App\Events\QueueUpdated::dispatch();
        \App\Models\AuditLog::record('CALLED PATIENT', "Called specific ticket {$ticket->ticket_number} for {$ticket->service->name}");

        return back()->with('success', "Patient called.");
    }

    public function skip(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);

        $ticket = QueueTicket::with('service')->findOrFail($request->id);
        $user = $request->user();

        if ($user->role !== 'admin' && $user->department !== $ticket->service->name) {
            abort(403, 'Unauthorized action for this department.');
        }

        DB::transaction(function () use ($ticket) {
            QueueTicket::where('id', $ticket->id)
                ->whereIn('status', ['waiting', 'called'])
                ->lockForUpdate()
                ->update(['status' => 'skipped']);
        });

        \App\Events\QueueUpdated::dispatch();
        \App\Models\AuditLog::record('SKIPPED PATIENT', "Skipped ticket {$ticket->ticket_number} at {$ticket->service->name}");

        return back();
    }

    public function complete(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);

        $ticket = QueueTicket::with('service')->findOrFail($request->id);
        $user = $request->user();

        if ($user->role !== 'admin' && $user->department !== $ticket->service->name) {
            abort(403, 'Unauthorized action for this department.');
        }

        DB::transaction(function () use ($ticket) {
            QueueTicket::where('id', $ticket->id)
                ->where('status', 'called')
                ->lockForUpdate()
                ->update(['status' => 'completed']);
        });

        \App\Events\QueueUpdated::dispatch();
        \App\Models\AuditLog::record('COMPLETED PATIENT', "Completed ticket {$ticket->ticket_number} at {$ticket->service->name}");

        return back();
    }

    public function recall(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);

        $ticket = QueueTicket::with('service')->findOrFail($request->id);
        $user = $request->user();

        if ($user->role !== 'admin' && $user->department !== $ticket->service->name) {
            abort(403, 'Unauthorized action for this department.');
        }

        DB::transaction(function () use ($ticket) {
            QueueTicket::where('id', $ticket->id)
                ->where('status', 'called')
                ->lockForUpdate()
                ->update(['updated_at' => now()]);
        });

        \App\Events\QueueUpdated::dispatch();
        \App\Models\AuditLog::record('RECALLED PATIENT', "Recalled ticket {$ticket->ticket_number} at {$ticket->service->name}");

        return back()->with('success', 'Patient recalled.');
    }

    public function resetAndExport()
    {
        QueueTicket::whereDate('created_at', today())
            ->whereNotIn('status', ['completed', 'skipped', 'reset'])
            ->update(['status' => 'skipped']);

        $tickets = QueueTicket::with('service')
            ->whereDate('created_at', today())
            ->where('status', '!=', 'reset')
            ->get();

        $services = ServiceSetting::all();
        foreach ($services as $service) {
            QueueTicket::create([
                'service_id' => $service->id,
                'ticket_number' => 'RESET',
                'status' => 'reset'
            ]);
        }

        \App\Events\QueueUpdated::dispatch();
        \App\Models\AuditLog::record('MANUAL RESET', "Manually triggered an end-of-day reset and data export.");

        if ($tickets->isEmpty()) {
            return back()->with('error', 'No tickets today to export.');
        }

        $filename = 'RHU2_Queue_Report_' . now()->format('Y_m_d_His') . '.xlsx';
        return Excel::download(new QueueExport($tickets), $filename);
    }

    public function storeSettings(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:service_settings,name',
            'letter_prefix' => 'required|string|max:2|unique:service_settings,letter_prefix',
            'icon_string' => 'required|string',
            'color_theme' => 'required|string',
            'is_active' => 'required|boolean',
        ], [
            'letter_prefix.unique' => 'This ticket prefix is already used by another department.'
        ]);

        ServiceSetting::create($request->all());
        return back()->with('success', 'New service department created successfully.');
    }

    public function settings()
    {
        $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);
        $services = ServiceSetting::all();

        return Inertia::render('Admin/Settings', [
            'system_settings' => $systemSettings,
            'services' => $services
        ]);
    }

    public function updateSystemSettings(Request $request)
    {
        $request->validate([
            'kiosk_title' => 'required|string|max:255',
            'kiosk_subtitle' => 'required|string|max:255',
            'monitor_title' => 'required|string|max:255',
            'monitor_subtitle' => 'required|string|max:255',
            'monitor_waiting_title' => 'required|string|max:255',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,webp,svg|max:2048',
        ]);

        $settings = SystemSetting::firstOrCreate(['id' => 1]);
        $data = $request->except(['logo', 'remove_logo']);

        if ($request->hasFile('logo')) {
            if ($settings->logo_path) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($settings->logo_path);
            }
            $path = $request->file('logo')->store('logos', 'public');
            $data['logo_path'] = $path;
        } elseif ($request->boolean('remove_logo')) {
            if ($settings->logo_path) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($settings->logo_path);
            }
            $data['logo_path'] = null;
        }

        $settings->update($data);

        return back()->with('success', 'System settings updated.');
    }

    public function updateSettings(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:service_settings,name,' . $id,
            'letter_prefix' => 'required|string|max:2|unique:service_settings,letter_prefix,' . $id,
            'icon_string' => 'required|string',
            'color_theme' => 'required|string',
            'is_active' => 'required|boolean',
        ], [
            'letter_prefix.unique' => 'This ticket prefix is already used by another department.'
        ]);

        $service = ServiceSetting::findOrFail($id);
        $service->update($request->all());

        return back()->with('success', 'Settings updated successfully.');
    }

    public function reports(\Illuminate\Http\Request $request)
    {
        $user = $request->user();
        $services = \App\Models\ServiceSetting::all();

        $chartData = collect([]);
        if ($user->role === 'admin') {
            $chartData = \App\Models\QueueTicket::select(
                \Illuminate\Support\Facades\DB::raw('DATE(created_at) as date'),
                'service_id',
                \Illuminate\Support\Facades\DB::raw('count(*) as total')
            )
                ->with('service')
                ->where('created_at', '>=', now()->subDays(6)->startOfDay())
                ->groupBy('date', 'service_id')
                ->orderBy('date', 'asc')
                ->get()
                ->map(function ($item) {
                    return [
                        'date' => $item->date,
                        'department' => $item->service->name ?? 'Unknown',
                        'total' => $item->total
                    ];
                });
        }

        $totalSystemRecords = \App\Models\QueueTicket::count();

        $query = \App\Models\QueueTicket::with('service')
            ->whereIn('status', ['completed', 'skipped']);

        if ($user->role === 'staff') {
            $staffService = \App\Models\ServiceSetting::where('name', $user->department)->first();
            if ($staffService) {
                $query->where('service_id', $staffService->id);
            } else {
                $query->where('service_id', 0);
            }
        } else {
            if ($request->filled('department') && $request->department !== 'all') {
                $service = \App\Models\ServiceSetting::where('name', $request->department)->first();
                if ($service) {
                    $query->where('service_id', $service->id);
                }
            }
        }

        if ($request->filled('year') && $request->year !== 'all') {
            $query->whereYear('created_at', $request->year);
        }

        if ($request->filled('month') && $request->month !== 'all') {
            $query->whereMonth('created_at', $request->month);
        }

        if ($request->filled('day')) {
            $query->whereDate('created_at', $request->day);
        }

        $tickets = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        $tickets->getCollection()->transform(function ($ticket) {
            $ticket->department = $ticket->service->name ?? 'Unknown';
            return $ticket;
        });

        return inertia('Admin/Reports', [
            'services' => $services,
            'chartData' => $chartData,
            'totalSystemRecords' => $totalSystemRecords,
            'tickets' => $tickets,
            'filters' => $request->only(['department', 'year', 'month', 'day'])
        ]);
    }

    public function exportFiltered(Request $request)
    {
        $user = $request->user();
        $query = \App\Models\QueueTicket::with('service')
            ->whereIn('status', ['completed', 'skipped']);

        $filenameParts = ['QueueRecords'];

        if ($user->role === 'staff') {
            $staffService = \App\Models\ServiceSetting::where('name', $user->department)->first();
            if ($staffService) {
                $query->where('service_id', $staffService->id);
                $filenameParts[] = str_replace(' ', '', $staffService->name);
            } else {
                return back()->with('error', 'Invalid department assignment.');
            }
        } else {
            if ($request->filled('department') && $request->department !== 'all') {
                $service = \App\Models\ServiceSetting::where('name', $request->department)->first();
                if ($service) {
                    $query->where('service_id', $service->id);
                    $filenameParts[] = str_replace(' ', '', $request->department);
                }
            }
        }

        if ($request->filled('year') && $request->year !== 'all') {
            $query->whereYear('created_at', $request->year);
            $filenameParts[] = $request->year;
        }

        if ($request->filled('month') && $request->month !== 'all') {
            $query->whereMonth('created_at', $request->month);
            $filenameParts[] = date('M', mktime(0, 0, 0, $request->month, 10));
        }

        if ($request->filled('day')) {
            $query->whereDate('created_at', $request->day);
            $filenameParts[] = $request->day;
        }

        if (count($filenameParts) === 1) {
            $filenameParts[] = 'All';
        }

        $tickets = $query->orderBy('created_at', 'desc')->get();

        if ($tickets->isEmpty()) {
            return back()->with('error', 'No records found for the selected filters.');
        }

        $filename = implode('_', $filenameParts) . '.xlsx';

        return \Maatwebsite\Excel\Facades\Excel::download(new \App\Exports\QueueExport($tickets), $filename);
    }

    public function importData(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:5120',
        ]);

        try {
            \Maatwebsite\Excel\Facades\Excel::import(new \App\Imports\QueueImport, $request->file('file'));
            return back()->with('success', 'Historical queue data restored successfully.');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Import failed. Ensure the file is a valid Gerona RHU2 export.']);
        }
    }

    public function exportTodaySummary(\Illuminate\Http\Request $request)
    {
        $user = $request->user();

        $query = \App\Models\QueueTicket::with('service')
            ->whereDate('created_at', today())
            ->whereIn('status', ['completed', 'skipped'])
            ->selectRaw('service_id, status, count(*) as total')
            ->groupBy('service_id', 'status');

        if ($user->role === 'staff') {
            $staffService = \App\Models\ServiceSetting::where('name', $user->department)->first();
            if ($staffService) {
                $query->where('service_id', $staffService->id);
            } else {
                return back()->with('error', 'Invalid department assignment.');
            }
        }

        $summary = $query->get();
        $data = [];

        foreach ($summary as $item) {
            $deptName = $item->service->name ?? 'Unknown';

            if (!isset($data[$deptName])) {
                $data[$deptName] = [
                    'Department' => $deptName,
                    'Completed Patients' => 0,
                    'Skipped Patients' => 0,
                    'Total Handled' => 0
                ];
            }

            if ($item->status === 'completed') {
                $data[$deptName]['Completed Patients'] = $item->total;
            } elseif ($item->status === 'skipped') {
                $data[$deptName]['Skipped Patients'] = $item->total;
            }

            $data[$deptName]['Total Handled'] += $item->total;
        }

        if (empty($data)) {
            return back()->with('error', 'No tickets have been processed today yet.');
        }

        $filename = 'RHU2_Summary_' . now()->format('Y_m_d') . '.xlsx';

        return \Maatwebsite\Excel\Facades\Excel::download(
            new \App\Exports\TodaySummaryExport(collect($data)),
            $filename
        );
    }
}
