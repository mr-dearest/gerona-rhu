<?php

namespace App\Http\Requests\Auth; // Note: Ensure correct namespace usually App\Http\Middleware
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        // Check if user is logged in and matches the specific role
        if ($request->user() && $request->user()->role === $role) {
            return $next($request);
        }

        // If not, kick them out with a 403 Forbidden error
        abort(403, 'Unauthorized access.');
    }
}
