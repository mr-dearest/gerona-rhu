<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create the default Admin Account
        User::factory()->create([
            'name' => 'RHU Administrator',
            'username' => 'admin', // New login credential
            'role' => 'admin',     // Set role to admin
            'email' => 'admin@rhu.gov.ph',
            'password' => Hash::make('password'), // Default password
        ]);

        // 2. Create a default Staff Account (Optional but highly recommended for testing)
        User::factory()->create([
            'name' => 'RHU Staff',
            'username' => 'staff', // New login credential
            'role' => 'staff',     // Set role to staff
            'email' => 'staff@rhu.gov.ph',
            'password' => Hash::make('password'), // Default password
        ]);

        // 3. Generate the Dynamic Display Settings
        $this->call([
            ServiceSettingSeeder::class,
        ]);
    }
}
