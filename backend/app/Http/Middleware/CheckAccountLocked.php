<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckAccountLocked
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if ($user && $user->isLocked()) {
            return response()->json([
                'message' => 'Compte temporairement bloqué suite à plusieurs tentatives échouées. Réessayez dans 30 minutes.',
            ], 423);
        }

        return $next($request);
    }
}
