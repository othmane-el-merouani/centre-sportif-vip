<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("ALTER TABLE clients MODIFY COLUMN statut ENUM('actif', 'inactif', 'suspendu', 'en_attente') DEFAULT 'actif'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE clients MODIFY COLUMN statut ENUM('actif', 'inactif', 'suspendu') DEFAULT 'actif'");
    }
};
