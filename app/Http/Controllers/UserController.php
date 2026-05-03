<?php
//app\Http\Controllers\UserController.php
namespace App\Http\Controllers;

use App\Models\User;
use App\Models\ServiceSetting;
use App\Models\AuditLog;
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

        $users = $query->orderBy('name')->paginate(10, ['*'], 'users_page')->withQueryString();
        $services = ServiceSetting::select('id', 'name')->get();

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
            'department' => 'nullable|string|required_if:role,staff|exists:service_settings,name',
            'password' => 'required|string|min:8',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        if ($validated['role'] === 'admin') $validated['department'] = null;

        $newUser = User::create($validated);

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
            'department' => 'nullable|string|required_if:role,staff|exists:service_settings,name',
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

        AuditLog::record('DELETED USER', "Permanently deleted account: {$deletedName}");

        return back()->with('success', 'User account deleted.');
    }
}
