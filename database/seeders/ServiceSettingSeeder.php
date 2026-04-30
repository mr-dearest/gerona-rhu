<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ServiceSetting;

class ServiceSettingSeeder extends Seeder
{
    public function run(): void
    {
        ServiceSetting::updateOrCreate(
            ['department' => 'laboratory'],
            [
                'title' => 'Laboratory',
                'icon' => 'solar:test-tube-bold-duotone',
                'status_text' => 'Now Processing',
                'footer_msg' => 'Please proceed to the Laboratory Counter',
                'color_text' => 'text-blue-600',
                'color_bg' => 'bg-blue-50',
                'color_border' => 'border-blue-200',
            ]
        );

        ServiceSetting::updateOrCreate(
            ['department' => 'xray'],
            [
                'title' => 'X-Ray Unit',
                'icon' => 'solar:bone-bold-duotone',
                'status_text' => 'Now Processing',
                'footer_msg' => 'Please proceed to the X-Ray Room',
                'color_text' => 'text-emerald-600',
                'color_bg' => 'bg-emerald-50',
                'color_border' => 'border-emerald-200',
            ]
        );
    }
}
