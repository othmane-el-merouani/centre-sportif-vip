<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // ── Login ──────────────────────────────────────────────────
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        // Utilisateur introuvable
        if (!$user) {
            return response()->json(['message' => 'Email ou mot de passe incorrect.'], 401);
        }

        // Compte bloqué
        if ($user->isLocked()) {
            return response()->json([
                'message' => 'Compte bloqué temporairement. Réessayez dans 30 minutes.',
            ], 423);
        }

        // Compte inactif
        if (!$user->active) {
            return response()->json(['message' => 'Compte désactivé. Contactez l\'administrateur.'], 403);
        }

        // Mauvais mot de passe
        if (!Hash::check($request->password, $user->password)) {
            $user->incrementFailedAttempts();

            $remaining = 5 - $user->failed_login_attempts;
            $message   = $remaining > 0
                ? "Mot de passe incorrect. $remaining tentative(s) restante(s)."
                : 'Compte bloqué pendant 30 minutes.';

            return response()->json(['message' => $message], 401);
        }

        // Succès — reset les tentatives et crée le token
        $user->resetFailedAttempts();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie.',
            'token'   => $token,
            'user'    => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role,
            ],
        ]);
    }

    // ── Me (profil connecté) ───────────────────────────────────
    public function me(Request $request)
    {
        $user = $request->user()->load(['coach', 'client']);

        return response()->json([
            'id'     => $user->id,
            'name'   => $user->name,
            'email'  => $user->email,
            'role'   => $user->role,
            'active' => $user->active,
            'profile' => $user->role === 'coach' ? $user->coach : $user->client,
        ]);
    }

    // ── Logout ─────────────────────────────────────────────────
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    // ── Forgot Password ────────────────────────────────────────
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Email introuvable.'], 404);
        }

        $status = Password::sendResetLink(['email' => $request->email]);

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json(['message' => 'Email de réinitialisation envoyé.']);
        }

        return response()->json(['message' => 'Erreur: ' . $status], 500);
    }

    // ── Reset Password ─────────────────────────────────────────
    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill(['password' => Hash::make($password)])->save();
                $user->tokens()->delete(); // invalide tous les tokens existants
            }
        );

        return $status === Password::PASSWORD_RESET
            ? response()->json(['message' => 'Mot de passe réinitialisé avec succès.'])
            : response()->json(['message' => 'Token invalide ou expiré.'], 400);
    }

    public function register(Request $request)
    {
        $request->validate([
            'name'           => 'required|string|max:255',
            'email'          => 'required|email|unique:users,email',
            'password'       => 'required|string|min:8|confirmed',
            'telephone'      => 'nullable|string',
            'date_naissance' => 'nullable|date',
            'specialite'     => 'required|string',
            'plan'           => 'required|string|in:mensuel,trimestriel,annuel',
            'payment_method' => 'required|in:card,cash'
        ]);

        // Déterminer le montant annuel selon le plan
        $montant = 3600.00;
        if ($request->plan === 'trimestriel') $montant = 3200.00;
        if ($request->plan === 'annuel') $montant = 2800.00;

        // Assigner un coach de cette spécialité (le premier trouvé ou null si aucun)
        $coach = DB::table('coaches')->where('specialite', $request->specialite)->inRandomOrder()->first();
        $coach_id = $coach ? $coach->id : null;

        return DB::transaction(function () use ($request, $montant, $coach_id) {
            $user = User::create([
                'name'     => $request->name,
                'email'    => $request->email,
                'password' => Hash::make($request->password),
                'role'     => 'client',
                'active'   => true,
            ]);

            $client = \App\Models\Client::create([
                'user_id'          => $user->id,
                'nom'              => explode(' ', $request->name, 2)[1] ?? $request->name,
                'prenom'           => explode(' ', $request->name, 2)[0],
                'telephone'        => $request->telephone,
                'date_naissance'   => $request->date_naissance,
                'date_inscription' => now()->toDateString(),
                'statut'           => $request->payment_method === 'cash' ? 'en_attente' : 'actif',
                'coach_id'         => $coach_id,
            ]);

            $cotisation = \App\Models\Cotisation::create([
                'client_id'        => $client->id,
                'annee'            => now()->year,
                'montant_annuel'   => $montant,
                'statut'           => 'active',
                'date_inscription' => now()->toDateString(),
                'date_expiration'  => now()->addYear()->toDateString(),
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message' => 'Compte créé avec succès. Bienvenue !',
                'token'   => $token,
                'user'    => [
                    'id'    => $user->id,
                    'name'  => $user->name,
                    'email' => $user->email,
                    'role'  => $user->role,
                ],
            ], 201);
        });
    }
}
