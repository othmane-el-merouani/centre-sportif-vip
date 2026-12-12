<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Auth\Notifications\ResetPassword;

use App\Models\AdminNotification;
use App\Models\User;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
        ResetPassword::createUrlUsing(function ($user, string $token) {
            $lien = 'http://localhost:5173/reset-password?token=' . $token . '&email=' . urlencode($user->email);

            AdminNotification::create([
                'type'       => 'reset_password',
                'titre'      => 'Demande de réinitialisation de mot de passe',
                'message'    => $user->name . ' a demandé une réinitialisation de mot de passe.',
                'lien'       => $lien,
                'lien_label' => 'Copier le lien de réinitialisation',
                'lu'         => false,
            ]);

            return $lien;
        });
    }
}
