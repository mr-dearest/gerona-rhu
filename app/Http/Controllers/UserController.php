<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\ServiceSetting;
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

        $users = $query->orderBy('name')->paginate(10)->withQueryString();

        // Fetch services to populate the department dropdown
        $services = ServiceSetting::select('id', 'name')->get();

        $auditLogs = ['data' => [], 'links' => []];

        return Inertia::render('Admin/UserManagement', [
            'users' => $users,
            'services' => $services, // Pass to frontend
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
            'department' => 'nullable|string|required_if:role,staff', // Required for staff
            'password' => 'required|string|min:8',
        ]);

        $validated['password'] = Hash::make($validated['password']);

        // Ensure admins don't get accidentally assigned a department
        if ($validated['role'] === 'admin') {
            $validated['department'] = null;
        }

        User::create($validated);

        return back()->with('success', 'User account created successfully.');
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => ['required', 'string', 'max:255', \Illuminate\Validation\Rule::unique('users')->ignore($user->id)],
            'role' => 'required|in:admin,staff',
            'department' => 'nullable|string|required_if:role,staff', // Required for staff
            'password' => 'nullable|string|min:8',
        ]);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        if ($validated['role'] === 'admin') {
            $validated['department'] = null;
        }

        $user->update($validated);

        return back()->with('success', 'User account updated successfully.');
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);

        if (auth()->id() === $user->id) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $user->delete();
        return back()->with('success', 'User account deleted.');
    }
}
