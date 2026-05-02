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
            'username' => 'admin',
            'role' => 'admin',
            'email' => 'admin@rhu.gov.ph',
            'password' => Hash::make('password'),
        ]);

        // 2. Create a default Staff Account
        User::factory()->create([
            'name' => 'RHU Staff',
            'username' => 'staff',
            'role' => 'staff',
            'department' => 'Laboratory', // <--- FIX: Assigned them to a valid department
            'email' => 'staff@rhu.gov.ph',
            'password' => Hash::make('password'),
        ]);

        // 3. Generate the Dynamic Display Settings
        $this->call([
            ServiceSettingSeeder::class,
        ]);
    }
}
