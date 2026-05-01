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

    // Optional: Helper to get tickets for this specific service today
    public function tickets()
    {
        return $this->hasMany(QueueTicket::class, 'service_id');
    }
}
