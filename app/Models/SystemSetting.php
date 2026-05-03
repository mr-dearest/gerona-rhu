<?php
//app\Models\SystemSetting.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SystemSetting extends Model
{
    protected $fillable = [
        'kiosk_title',
        'kiosk_subtitle',
        'monitor_title',
        'monitor_subtitle',
        'monitor_waiting_title',
        'logo_path'
    ];
}
