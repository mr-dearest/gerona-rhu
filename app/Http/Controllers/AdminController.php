<?php

namespace App\Http\Controllers;

use Maatwebsite\Excel\Facades\Excel;
use App\Exports\QueueExport;
use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class AdminController extends Controller
{
    /**
     * Render the Main Admin Dashboard.
     */
    public function index()
    {
        // Fetch dynamic settings to pass to the frontend
        $settings = ServiceSetting::all()->keyBy('department');

        // Fetch the active and upcoming tickets for Laboratory
        // Added orderBy updated_at to ensure we get the most recently called ticket
        $labCurrent = QueueTicket::where('department', 'laboratory')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $labNext = QueueTicket::where('department', 'laboratory')->where('status', 'waiting')->oldest()->first();
        $labWaitingCount = QueueTicket::where('department', 'laboratory')->where('status', 'waiting')->count();

        // Fetch the active and upcoming tickets for X-Ray
        $xrayCurrent = QueueTicket::where('department', 'xray')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $xrayNext = QueueTicket::where('department', 'xray')->where('status', 'waiting')->oldest()->first();
        $xrayWaitingCount = QueueTicket::where('department', 'xray')->where('status', 'waiting')->count();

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
     * Render the Queue Control Panel (Used by Staff & Admin)
     */
    public function queueControl()
    {
        // Fetch current state to pass to the React view
        $labCurrent = QueueTicket::where('department', 'laboratory')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $labNext = QueueTicket::where('department', 'laboratory')->where('status', 'waiting')->oldest()->first();

        $xrayCurrent = QueueTicket::where('department', 'xray')->where('status', 'called')->orderBy('updated_at', 'desc')->first();
        $xrayNext = QueueTicket::where('department', 'xray')->where('status', 'waiting')->oldest()->first();

        return Inertia::render('QueueControl', [
            'lab' => [
                'current' => $labCurrent ? $labCurrent->ticket_number : '---',
                'next' => $labNext ? $labNext->ticket_number : '---',
                'current_id' => $labCurrent ? $labCurrent->id : null,
            ],
            'xray' => [
                'current' => $xrayCurrent ? $xrayCurrent->ticket_number : '---',
                'next' => $xrayNext ? $xrayNext->ticket_number : '---',
                'current_id' => $xrayCurrent ? $xrayCurrent->id : null,
            ]
        ]);
    }

    /**
     * Call the next patient in line.
     * Secured with DB Transaction to prevent race conditions.
     */
    public function callNext(Request $request)
    {
        $validated = $request->validate([
            'department' => 'required|in:laboratory,xray'
        ]);

        $dept = $validated['department'];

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
                $nextTicket->update(['status' => 'called']);
            }
        });

        // Inertia automatically re-renders the page with fresh data!
        return back()->with('success', "Next patient called for " . ucfirst($dept) . ".");
    }

    /**
     * Skip a patient (No-show).
     */
    public function skip(Request $request)
    {
        $request->validate(['ticket_id' => 'required|exists:queue_tickets,id']);

        QueueTicket::where('id', $request->ticket_id)
            ->update(['status' => 'skipped']);

        return back()->with('success', 'Patient skipped.');
    }

    /**
     * Recall a patient (ping the monitor again).
     */
    public function recall(Request $request)
    {
        $request->validate(['ticket_id' => 'required|exists:queue_tickets,id']);

        // "Touching" the record updates the `updated_at` timestamp.
        // If your monitor relies on updated_at to trigger animations/sounds, this will do it.
        QueueTicket::where('id', $request->ticket_id)->touch();

        return back()->with('success', 'Patient recalled.');
    }

    /**
     * Reset the queue and download the Excel report.
     */
    public function resetAndExport()
    {
        // 1. Grab ALL tickets from the database and save them to memory
        $tickets = QueueTicket::all();

        if ($tickets->isEmpty()) {
            return back()->with('error', 'No tickets to export.');
        }

        // 2. WIPE THE DATABASE!
        // truncate() deletes everything AND resets the auto-increment IDs back to 1
        QueueTicket::truncate();

        // 3. Generate the file name with today's date
        $filename = 'RHU_Queue_Report_' . now()->format('Y_m_d') . '.xlsx';

        // 4. Send the Excel file to the browser
        return Excel::download(new QueueExport($tickets), $filename);
    }
    /**
     * Render the Settings Page.
     */
    public function settings()
    {
        // Get all settings, keyed by department (e.g., 'laboratory', 'xray')
        $settings = \App\Models\ServiceSetting::all()->keyBy('department');

        return Inertia::render('Admin/Settings', [
            'settings' => $settings
        ]);
    }

    /**
     * Update the Service Settings.
     */
    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'department' => 'required|string',
            'title' => 'required|string|max:255',
            'icon' => 'required|string|max:255',
            'statusText' => 'required|string|max:255',
            'footerMsg' => 'required|string|max:255',
            'colorText' => 'required|string',
            'colorBg' => 'required|string',
            'colorBorder' => 'required|string',
            'is_active' => 'boolean',
        ]);

        \App\Models\ServiceSetting::updateOrCreate(
            ['department' => $validated['department']],
            $validated
        );

        return back()->with('success', ucfirst($validated['department']) . ' settings updated successfully!');
    }
    /**
     * Render the Reports UI.
     */
    public function reports()
    {
        return Inertia::render('Admin/Reports');
    }

    /**
     * Handle the filtered Export request (Non-destructive)
     */
    public function exportFiltered(Request $request)
    {
        $query = QueueTicket::query();

        // 1. Filter by Department
        if ($request->filled('department') && $request->department !== 'all') {
            $query->where('department', $request->department);
        }

        // 2. Filter by Date
        if ($request->filled('date_filter')) {
            if ($request->date_filter === 'today') {
                $query->whereDate('created_at', today());
            } elseif ($request->date_filter === 'week') {
                $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
            } elseif ($request->date_filter === 'month') {
                $query->whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year);
            }
            // If 'all', we don't apply any date constraints
        }

        $tickets = $query->orderBy('created_at', 'desc')->get();

        if ($tickets->isEmpty()) {
            return back()->with('error', 'No records found for the selected filters.');
        }

        // Generate dynamic filename
        $deptName = $request->department === 'all' ? 'All_Depts' : ucfirst($request->department);
        $dateName = ucfirst($request->date_filter ?? 'All_Time');
        $filename = "RHU_{$deptName}_{$dateName}_Report_" . now()->format('Y_m_d_His') . ".xlsx";

        return Excel::download(new QueueExport($tickets), $filename);
    }
}
