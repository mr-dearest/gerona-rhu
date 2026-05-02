<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\QueueController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\UserController;
use App\Models\ServiceSetting;
use App\Models\SystemSetting;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES (No Login Required)
|--------------------------------------------------------------------------
*/

// Welcome Page (Portal)
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
    ]);
});

Route::get('/kiosk', function () {
    // firstOrCreate will create row ID 1 with defaults if it doesn't exist
    $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);

    $services = ServiceSetting::where('is_active', true)
        ->select('id', 'name', 'icon_string', 'color_theme')
        ->get();

    return Inertia::render('Kiosk/Index', [
        'system_settings' => $systemSettings,
        'services' => $services
    ]);
})->name('kiosk');

// Monitor Screen (TV Display)
Route::get('/monitor', function () {
    return Inertia::render('Monitor');
})->name('monitor');

// API Endpoint for Kiosk buttons to generate a ticket
Route::post('/api/queue/generate', [QueueController::class, 'generateTicket'])->name('queue.generate');

// API Endpoint for the Monitor to fetch the current queue status
Route::get('/api/queue/monitor', [QueueController::class, 'getMonitorData'])->name('queue.monitor');


/*
|--------------------------------------------------------------------------
| AUTHENTICATED ROUTES (Must be logged in)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {

    // --- SHARED ROUTES (Both Admin & Staff have access) ---
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Queue Control Page & Actions (Shared)
    Route::get('/queue-control', [AdminController::class, 'queueControl'])->name('queue.control');
    Route::post('/queue/call-next', [AdminController::class, 'callNext'])->name('queue.callNext');
    Route::post('/queue/skip', [AdminController::class, 'skip'])->name('queue.skip');
    Route::post('/queue/recall', [AdminController::class, 'recall'])->name('queue.recall');
    Route::post('/queue/complete', [AdminController::class, 'complete'])->name('queue.complete'); // Added missing route

    // --- 🧑‍💼 ADMIN ONLY ROUTES ---
    Route::middleware('role:admin')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'index'])->name('dashboard');
        Route::get('/admin/queue/reset', [AdminController::class, 'resetAndExport'])->name('admin.reset');

        // Settings Routes
        Route::get('/admin/settings', [AdminController::class, 'settings'])->name('admin.settings');

        // FIX: Changed from Route::post to Route::put, and added {id}
        Route::put('/admin/settings/{id}', [AdminController::class, 'updateSettings'])->name('admin.settings.update');

        Route::post('/admin/system-settings', [AdminController::class, 'updateSystemSettings'])->name('admin.system_settings.update');
        // User Management Routes (Note the {user} parameter here for Route Model Binding)
        Route::get('/admin/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/admin/users', [UserController::class, 'store'])->name('users.store');
        Route::patch('/admin/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/admin/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        // Reports Routes
        Route::get('/admin/reports', [AdminController::class, 'reports'])->name('admin.reports');
        Route::get('/admin/reports/export', [AdminController::class, 'exportFiltered'])->name('admin.reports.export');
    });


    // --- 👩‍⚕️ STAFF ONLY ROUTES ---
    Route::middleware('role:staff')->group(function () {
        // Since Staff now use the shared /queue-control route above,
        // you might not even need this placeholder anymore!
        Route::get('/staff/queue', function () {
            return Inertia::render('StaffQueue'); // Placeholder for their UI
        })->name('staff.queue');
    });
});

require __DIR__ . '/auth.php';
