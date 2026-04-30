<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\QueueController;
use App\Http\Controllers\AdminController;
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

// Kiosk Screen (Electron App)
Route::get('/kiosk', function () {
    return Inertia::render('Kiosk');
})->name('kiosk');

// Monitor Screen (TV Display)
Route::get('/monitor', function () {
    return Inertia::render('Monitor');
})->name('monitor');

// API Endpoint for Kiosk buttons to generate a ticket
Route::post('/api/queue/generate', [QueueController::class, 'generateTicket'])->name('queue.generate');

// NEW: API Endpoint for the Monitor to fetch the current queue status
Route::get('/api/queue/monitor', [QueueController::class, 'getMonitorData'])->name('queue.monitor');
/*
|--------------------------------------------------------------------------
| AUTHENTICATED ROUTES (Must be logged in)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {

    // --- SHARED ROUTES (Both Admin & Staff) ---
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Both Admin and Staff can call the next patient
    Route::post('/queue/call-next', [AdminController::class, 'callNext'])->name('queue.callNext');


    // --- 🧑‍💼 ADMIN ONLY ROUTES ---
    Route::middleware('role:admin')->group(function () {
        // Admin Dashboard
        Route::get('/dashboard', [AdminController::class, 'index'])->name('dashboard');

        // Reset Queue & Export
        Route::get('/admin/queue/reset', [AdminController::class, 'resetAndExport'])->name('admin.reset');
        // --- SHARED ROUTES (Both Admin & Staff) ---
        Route::get('/queue-control', [AdminController::class, 'queueControl'])->name('queue.control');
        Route::post('/queue/call-next', [AdminController::class, 'callNext'])->name('queue.callNext');
        Route::post('/queue/skip', [AdminController::class, 'skip'])->name('queue.skip');
        Route::post('/queue/recall', [AdminController::class, 'recall'])->name('queue.recall');
        // Future Admin Routes will go here (Settings, Users, Reports)
    });


    // --- 👩‍⚕️ STAFF ONLY ROUTES ---
    Route::middleware('role:staff')->group(function () {
        // Since Staff can't see the main dashboard, they need their own Queue Control page
        // We will build this view in Phase 2, but here is the route ready to go:
        Route::get('/staff/queue', function () {
            return Inertia::render('StaffQueue'); // Placeholder for their UI
        })->name('staff.queue');
        // --- SHARED ROUTES (Both Admin & Staff) ---
        Route::get('/queue-control', [AdminController::class, 'queueControl'])->name('queue.control');
        Route::post('/queue/call-next', [AdminController::class, 'callNext'])->name('queue.callNext');
        Route::post('/queue/skip', [AdminController::class, 'skip'])->name('queue.skip');
        Route::post('/queue/recall', [AdminController::class, 'recall'])->name('queue.recall');
    });
});

require __DIR__ . '/auth.php';
