<?php
//database\seeders\ServiceSettingSeeder.php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ServiceSetting;

class ServiceSettingSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'name' => 'Laboratory',
                'letter_prefix' => 'L',
                'icon_string' => 'solar:test-tube-bold-duotone',
                'color_theme' => 'bg-blue-900',
                'is_active' => true,
            ],
            [
                'name' => 'X-Ray',
                'letter_prefix' => 'X',
                'icon_string' => 'solar:bone-bold-duotone',
                'color_theme' => 'bg-emerald-900',
                'is_active' => true,
            ],
            [
                'name' => 'Consultation',
                'letter_prefix' => 'C',
                'icon_string' => 'solar:stethoscope-bold-duotone',
                'color_theme' => 'bg-indigo-900',
                'is_active' => false,
            ]
        ];

        foreach ($services as $service) {
            ServiceSetting::create($service);
        }
    }
}
