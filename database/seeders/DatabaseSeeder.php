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
            'email' => 'admin@rhu.com',
            'password' => Hash::make('password'),
        ]);

        // 2. Generate the Dynamic Display Settings
        $this->call([
            ServiceSettingSeeder::class,
        ]);
    }
}
