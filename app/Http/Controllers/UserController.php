<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\ServiceSetting;
use App\Models\AuditLog; // <--- Import our new model
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();

        if ($request->filled('search')) {
            $searchTerm = '%' . $request->search . '%';
            $query->where('name', 'like', $searchTerm)
                ->orWhere('username', 'like', $searchTerm);
        }

        // We use 'users_page' to prevent pagination conflicts with Audit Logs
        $users = $query->orderBy('name')->paginate(10, ['*'], 'users_page')->withQueryString();
        $services = ServiceSetting::select('id', 'name')->get();

        // FIX: Fetch REAL Audit Logs, using 'logs_page' so it pages independently from users
        $auditLogs = AuditLog::with('user')
            ->latest()
            ->paginate(8, ['*'], 'logs_page')
            ->withQueryString();

        return Inertia::render('Admin/UserManagement', [
            'users' => $users,
            'services' => $services,
            'auditLogs' => $auditLogs,
            'filters' => $request->only(['search'])
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'role' => 'required|in:admin,staff',
            'department' => 'nullable|string|required_if:role,staff',
            'password' => 'required|string|min:8',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        if ($validated['role'] === 'admin') $validated['department'] = null;

        $newUser = User::create($validated);

        // RECORD ACTION
        AuditLog::record('CREATED USER', "Created new {$validated['role']} account for {$newUser->name}");

        return back()->with('success', 'User account created successfully.');
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => ['required', 'string', 'max:255', \Illuminate\Validation\Rule::unique('users')->ignore($user->id)],
            'role' => 'required|in:admin,staff',
            'department' => 'nullable|string|required_if:role,staff',
            'password' => 'nullable|string|min:8',
        ]);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
            AuditLog::record('PASSWORD RESET', "Reset password for {$user->name}");
        } else {
            unset($validated['password']);
        }

        if ($validated['role'] === 'admin') $validated['department'] = null;

        $user->update($validated);

        // RECORD ACTION
        AuditLog::record('UPDATED USER', "Updated account details for {$user->name}");

        return back()->with('success', 'User account updated successfully.');
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);

        if (auth()->id() === $user->id) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $deletedName = $user->name;
        $user->delete();

        // RECORD ACTION
        AuditLog::record('DELETED USER', "Permanently deleted account: {$deletedName}");

        return back()->with('success', 'User account deleted.');
    }
}
