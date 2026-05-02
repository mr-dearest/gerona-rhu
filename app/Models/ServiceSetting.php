<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'letter_prefix',
        'icon_string',
        'color_theme',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // Get all tickets belonging to this service
    public function tickets()
    {
        return $this->hasMany(QueueTicket::class, 'service_id');
    }
}
