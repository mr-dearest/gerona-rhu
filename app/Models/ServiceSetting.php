<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'department',
        'title',
        'icon',
        'status_text',
        'footer_msg',
        'color_text',
        'color_bg',
        'color_border',
    ];
}
