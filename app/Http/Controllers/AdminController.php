<?php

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
        $settings = ServiceSetting::all()->keyBy('name');

        // Note: You will want to make this dynamic later, but leaving it as-is
        // to not break your current Dashboard layout until we update that page!
        $labCurrent = QueueTicket::where('department', 'Laboratory')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $labNext = QueueTicket::where('department', 'Laboratory')->where('status', 'waiting')->oldest()->first();
        $labWaitingCount = QueueTicket::where('department', 'Laboratory')->where('status', 'waiting')->count();

        $xrayCurrent = QueueTicket::where('department', 'X-Ray')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $xrayNext = QueueTicket::where('department', 'X-Ray')->where('status', 'waiting')->oldest()->first();
        $xrayWaitingCount = QueueTicket::where('department', 'X-Ray')->where('status', 'waiting')->count();

        return Inertia::render('Dashboard', [
            'settings' => $settings,
            'queues' => [
                'laboratory' => [
                    'current' => $labCurrent,
                    'next' => $labNext,
                    'waitingCount' => $labWaitingCount
                ],
                'xray' => [
                    'current' => $xrayCurrent,
                    'next' => $xrayNext,
                    'waitingCount' => $xrayWaitingCount
                ],
            ]
        ]);
    }

    /**
     * Render the Queue Control Panel (Dynamic)
     */
    /**
     * Render the Queue Control Panel with Role-Based Access
     */
    public function queueControl(Request $request)
    {
        $user = $request->user();

        // 1. Filter services based on user role
        if ($user->role === 'admin') {
            $services = ServiceSetting::where('is_active', true)->get();
        } else {
            // Staff only sees their assigned department
            $services = ServiceSetting::where('is_active', true)
                ->where('name', $user->department)
                ->get();
        }

        // 2. Fetch tickets ONLY for the authorized services
        $serviceNames = $services->pluck('name');

        $tickets = QueueTicket::whereDate('created_at', today())
            ->whereIn('status', ['waiting', 'called'])
            ->whereIn('department', $serviceNames)
            ->orderBy('id', 'asc')
            ->get();

        return Inertia::render('QueueControl', [
            'services' => $services,
            'tickets' => $tickets
        ]);
    }
    /**
     * Call the next patient in line (Dynamic)
     */
    public function callNext(Request $request)
    {
        $request->validate([
            'service_name' => 'required|string|exists:service_settings,name'
        ]);

        $dept = $request->service_name;

        DB::transaction(function () use ($dept) {
            // 1. Mark the currently calling ticket as 'completed'
            QueueTicket::where('department', $dept)
                ->where('status', 'called')
                ->update(['status' => 'completed']);

            // 2. Find the next waiting ticket and mark it as 'called'
            $nextTicket = QueueTicket::where('department', $dept)
                ->where('status', 'waiting')
                ->oldest()
                ->first();

            if ($nextTicket) {
                $nextTicket->update(['status' => 'called', 'updated_at' => now()]);
            }
        });

        return back()->with('success', "Next patient called.");
    }

    public function skip(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);
        QueueTicket::where('id', $request->id)->update(['status' => 'skipped']);
        return back();
    }

    public function complete(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);
        QueueTicket::where('id', $request->id)->update(['status' => 'completed']);
        return back();
    }

    public function recall(Request $request)
    {
        $request->validate(['id' => 'required|exists:queue_tickets,id']);
        QueueTicket::where('id', $request->id)->touch();
        return back()->with('success', 'Patient recalled.');
    }

    public function resetAndExport()
    {
        $tickets = QueueTicket::all();

        if ($tickets->isEmpty()) {
            return back()->with('error', 'No tickets to export.');
        }

        QueueTicket::truncate();

        $filename = 'RHU_Queue_Report_' . now()->format('Y_m_d') . '.xlsx';
        return Excel::download(new QueueExport($tickets), $filename);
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
            'logo' => 'nullable|image|max:2048', // Max 2MB
        ]);

        $settings = SystemSetting::firstOrCreate(['id' => 1]);
        $data = $request->except('logo');

        if ($request->hasFile('logo')) {
            // Delete old logo if it exists
            if ($settings->logo_path) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($settings->logo_path);
            }
            // Store new logo
            $path = $request->file('logo')->store('logos', 'public');
            $data['logo_path'] = $path;
        }

        $settings->update($data);

        return back()->with('success', 'System settings updated.');
    }

    public function updateSettings(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'icon_string' => 'required|string',
            'color_theme' => 'required|string',
            'is_active' => 'required|boolean',
        ]);

        $service = ServiceSetting::findOrFail($id);
        $service->update($request->all());

        return back()->with('success', 'Settings updated successfully.');
    }

    /**
     * Render the Reports UI with Analytics Data.
     */
    /**
     * Render the Reports UI with Analytics Data and Filtered Table.
     */
    public function reports(\Illuminate\Http\Request $request)
    {
        $services = \App\Models\ServiceSetting::all();

        // 1. Chart Data: Fetch ticket counts grouped by Date and Department for the last 7 days
        $chartData = \App\Models\QueueTicket::select(
            \Illuminate\Support\Facades\DB::raw('DATE(created_at) as date'),
            'department',
            \Illuminate\Support\Facades\DB::raw('count(*) as total')
        )
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->groupBy('date', 'department')
            ->orderBy('date', 'asc')
            ->get();

        // 2. Total Records Badge
        $totalSystemRecords = \App\Models\QueueTicket::count();

        // 3. Filter Query for the Data Table
        $query = \App\Models\QueueTicket::query();

        if ($request->filled('department') && $request->department !== 'all') {
            $query->where('department', $request->department);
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

        // 4. Execute Pagination (20 items per page) and keep query strings attached for the Next/Prev buttons
        $tickets = $query->orderBy('created_at', 'desc')->paginate(20)->withQueryString();

        return inertia('Admin/Reports', [
            'services' => $services,
            'chartData' => $chartData,
            'totalSystemRecords' => $totalSystemRecords,
            'tickets' => $tickets,
            // Send the current filters back to React so the dropdowns stay selected
            'filters' => $request->only(['department', 'year', 'month', 'day'])
        ]);
    }

    public function exportFiltered(Request $request)
    {
        $query = \App\Models\QueueTicket::query();

        $filenameParts = ['QueueRecords'];

        // Apply Department Filter
        if ($request->filled('department') && $request->department !== 'all') {
            $query->where('department', $request->department);
            $filenameParts[] = str_replace(' ', '', $request->department);
        }

        // Apply Year Filter
        if ($request->filled('year') && $request->year !== 'all') {
            $query->whereYear('created_at', $request->year);
            $filenameParts[] = $request->year;
        }

        // Apply Month Filter
        if ($request->filled('month') && $request->month !== 'all') {
            $query->whereMonth('created_at', $request->month);
            $filenameParts[] = date('M', mktime(0, 0, 0, $request->month, 10)); // e.g., "Jan"
        }

        // Apply Exact Day Filter
        if ($request->filled('day')) {
            $query->whereDate('created_at', $request->day);
            $filenameParts[] = $request->day;
        }

        // If no filters were applied, just append "All"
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
    /**
     * Handle the Excel Import (Restoring Data)
     */
    public function importData(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:5120', // Max 5MB
        ]);

        try {
            // Note: You must generate an import class using:
            // php artisan make:import QueueImport --model=QueueTicket
            \Maatwebsite\Excel\Facades\Excel::import(new \App\Imports\QueueImport, $request->file('file'));

            return back()->with('success', 'Historical queue data restored successfully.');
        } catch (\Exception $e) {
            // Foolproof error handling returning to the Inertia frontend
            return back()->withErrors(['error' => 'Import failed. Ensure the file is a valid Gerona RHU export.']);
        }
    }
}
