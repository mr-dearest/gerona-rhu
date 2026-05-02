<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QueueTicket extends Model
{
    use HasFactory;

    protected $fillable = [
        'ticket_number',
        'service_id', // Changed from department
        'status',
    ];

    // Establish the inverse relationship
    public function service()
    {
        return $this->belongsTo(ServiceSetting::class, 'service_id');
    }
}
