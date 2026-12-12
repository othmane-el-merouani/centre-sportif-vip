<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Echeance;
use App\Models\AdminNotification;
use App\Models\ClientNotification;

class CheckEcheancesCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:check-echeances';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Vérifier les échéances de paiement à J-5 et J+30, et générer des alertes.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $todayPlus5 = now()->addDays(5)->toDateString();
        $todayMinus30 = now()->subDays(30)->toDateString();

        // 1. Alertes J-5
        $avant5Jours = Echeance::with(['cotisation.client'])
            ->where('statut', 'en_attente')
            ->whereDate('date_echeance', $todayPlus5)
            ->get();

        foreach ($avant5Jours as $echeance) {
            $client = $echeance->cotisation->client;
            if (!$client) continue;
            
            AdminNotification::create([
                'type' => 'warning',
                'titre' => 'Rappel Paiement (J-5)',
                'message' => "Le paiement de {$echeance->montant} MAD pour {$client->prenom} {$client->nom} est dû dans 5 jours.",
                'lien' => "/admin/paiements"
            ]);

            ClientNotification::create([
                'client_id' => $client->id,
                'type' => 'info',
                'titre' => 'Votre paiement approche',
                'message' => "Votre échéance de {$echeance->montant} MAD arrive à échéance dans 5 jours."
            ]);
        }

        $this->info("Rappels J-5 envoyés : " . $avant5Jours->count());

        // 2. Alertes J+30 (Retard majeur)
        $retard30Jours = Echeance::with(['cotisation.client'])
            ->where('statut', 'en_attente')
            ->whereDate('date_echeance', $todayMinus30)
            ->get();

        foreach ($retard30Jours as $echeance) {
            $client = $echeance->cotisation->client;
            if (!$client) continue;

            AdminNotification::create([
                'type' => 'danger',
                'titre' => 'Retard Majeur (> 30J)',
                'message' => "Le paiement de {$echeance->montant} MAD pour {$client->prenom} {$client->nom} a plus de 30 jours de retard.",
                'lien' => "/admin/paiements"
            ]);

            ClientNotification::create([
                'client_id' => $client->id,
                'type' => 'danger',
                'titre' => 'Retard de paiement critique',
                'message' => "Votre échéance de {$echeance->montant} MAD a dépassé les 30 jours de retard. Veuillez régulariser votre situation au plus vite."
            ]);
        }

        $this->info("Alertes Retard J+30 envoyées : " . $retard30Jours->count());
    }
}
