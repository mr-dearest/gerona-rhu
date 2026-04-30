<?php

namespace App\Http\Controllers;

use Maatwebsite\Excel\Facades\Excel;
use App\Exports\QueueExport;
use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class AdminController extends Controller
{
    public function index()
    {
        // Fetch dynamic settings to pass to the frontend
        $settings = ServiceSetting::all()->keyBy('department');

        // Fetch the active and upcoming tickets for Laboratory
        $labCurrent = QueueTicket::where('department', 'laboratory')->where('status', 'called')->first();
        $labNext = QueueTicket::where('department', 'laboratory')->where('status', 'waiting')->oldest()->first();
        $labWaitingCount = QueueTicket::where('department', 'laboratory')->where('status', 'waiting')->count();

        // Fetch the active and upcoming tickets for X-Ray
        $xrayCurrent = QueueTicket::where('department', 'xray')->where('status', 'called')->first();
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

    public function callNext(Request $request)
    {
        $validated = $request->validate([
            'department' => 'required|in:laboratory,xray'
        ]);
        $dept = $validated['department'];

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

        // Inertia automatically re-renders the page with fresh data!
        return back();
    }
    public function resetAndExport()
    {
        // 1. Grab ALL tickets from the database and save them to memory
        $tickets = QueueTicket::all();

        if ($tickets->isEmpty()) {
            return back(); // Nothing to export
        }

        // 2. WIPE THE DATABASE!
        // truncate() deletes everything AND resets the auto-increment IDs back to 1
        QueueTicket::truncate();

        // 3. Generate the file name with today's date
        $filename = 'RHU_Queue_Report_' . now()->format('Y_m_d') . '.xlsx';

        // 4. Send the Excel file to the browser
        return Excel::download(new QueueExport($tickets), $filename);
    }
}
