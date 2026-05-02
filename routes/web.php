<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\QueueController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\UserController;
use App\Models\ServiceSetting;
use App\Models\SystemSetting;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
    ]);
});

Route::get('/kiosk', function () {
    $systemSettings = SystemSetting::firstOrCreate(['id' => 1]);
    $services = ServiceSetting::where('is_active', true)
        ->select('id', 'name', 'icon_string', 'color_theme')
        ->get();

    return Inertia::render('Kiosk/Index', [
        'system_settings' => $systemSettings,
        'services' => $services
    ]);
})->name('kiosk');

Route::get('/monitor', function () {
    return Inertia::render('Monitor');
})->name('monitor');

Route::post('/api/queue/generate', [QueueController::class, 'generateTicket'])->name('queue.generate');
Route::get('/api/queue/monitor', [QueueController::class, 'getMonitorData'])->name('queue.monitor');

/*
|--------------------------------------------------------------------------
| AUTHENTICATED ROUTES
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () {

    // --- SHARED ROUTES (Admin & Staff) ---
    // Moved Dashboard here to prevent 403 errors on login for Staff
    Route::get('/dashboard', [AdminController::class, 'index'])->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/queue-control', [AdminController::class, 'queueControl'])->name('queue.control');
    Route::post('/queue/call-next', [AdminController::class, 'callNext'])->name('queue.callNext');
    Route::post('/queue/skip', [AdminController::class, 'skip'])->name('queue.skip');
    Route::post('/queue/recall', [AdminController::class, 'recall'])->name('queue.recall');
    Route::post('/queue/complete', [AdminController::class, 'complete'])->name('queue.complete');

    // --- ADMIN ONLY ROUTES ---
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/queue/reset', [AdminController::class, 'resetAndExport'])->name('admin.reset');

        // Settings
        Route::get('/admin/settings', [AdminController::class, 'settings'])->name('admin.settings');
        Route::put('/admin/settings/{id}', [AdminController::class, 'updateSettings'])->name('admin.settings.update');
        Route::post('/admin/system-settings', [AdminController::class, 'updateSystemSettings'])->name('admin.system_settings.update');

        // Users
        Route::get('/admin/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/admin/users', [UserController::class, 'store'])->name('users.store');
        Route::patch('/admin/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/admin/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

        // Reports
        Route::get('/admin/reports', [AdminController::class, 'reports'])->name('admin.reports');
        Route::get('/admin/reports/export', [AdminController::class, 'exportFiltered'])->name('admin.reports.export');

        Route::post('/admin/settings', [AdminController::class, 'storeSettings'])->name('admin.settings.store');

        Route::delete('/admin/audit-logs/flush', [App\Http\Controllers\AuditLogController::class, 'flush'])->name('audit-logs.flush');
        Route::get('/admin/audit-logs/export', [App\Http\Controllers\AuditLogController::class, 'export'])->name('audit-logs.export');
    });
});

require __DIR__ . '/auth.php';
