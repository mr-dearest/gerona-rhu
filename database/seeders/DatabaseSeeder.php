<?php
//database\seeders\DatabaseSeeder.php
namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'RHU II-Admin',
            'username' => 'admin',
            'role' => 'admin',
            'email' => 'admin@rhu.gov.ph',
            'password' => Hash::make('Admin_123'),
        ]);

        User::factory()->create([
            'name' => 'RHU II-Laboratory',
            'username' => 'laboratory',
            'role' => 'staff',
            'department' => 'Laboratory',
            'email' => 'laboratory@rhu.gov.ph',
            'password' => Hash::make('Lab_123'),
        ]);

        User::factory()->create([
            'name' => 'RHU II-X-Ray',
            'username' => 'xray',
            'role' => 'staff',
            'department' => 'X-Ray',
            'email' => 'xray@rhu.gov.ph',
            'password' => Hash::make('Xray_123'),
        ]);

        $this->call([
            ServiceSettingSeeder::class,
        ]);
    }
}
