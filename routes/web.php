<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\QueueController; // <-- Added this import
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminController;
use Inertia\Inertia;

// The standard Breeze welcome route (we will change this to the Monitor later)
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Load the React Kiosk Page
Route::get('/kiosk', function () {
    return Inertia::render('Kiosk');
});

// The API endpoint the buttons will hit
Route::post('/api/queue/generate', [QueueController::class, 'generateTicket']);

Route::get('/monitor', function () {
    return Inertia::render('Monitor');
});

Route::middleware(['auth', 'verified'])->group(function () {
    // Override the default Dashboard route
    Route::get('/dashboard', [AdminController::class, 'index'])->name('dashboard');

    // Action route for calling the next patient
    Route::post('/admin/queue/call-next', [AdminController::class, 'callNext'])->name('admin.callNext');

    // Default Profile routes
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/admin/queue/reset', [AdminController::class, 'resetAndExport'])->name('admin.reset');
});
require __DIR__ . '/auth.php';
