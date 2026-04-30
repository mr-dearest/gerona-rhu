<?php

namespace App\Exports;

use App\Models\QueueTicket;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class QueueExport implements FromCollection, WithHeadings, WithMapping
{
    protected $tickets;

    // We pass the tickets into this class so it knows what to export
    public function __construct($tickets)
    {
        $this->tickets = $tickets;
    }

    public function collection()
    {
        return $this->tickets;
    }

    public function headings(): array
    {
        return [
            'Ticket Number',
            'Department',
            'Status',
            'Time Generated',
            'Time Completed'
        ];
    }

    public function map($ticket): array
    {
        return [
            $ticket->ticket_number,
            strtoupper($ticket->department),
            strtoupper($ticket->status),
            $ticket->created_at->format('M d, Y - h:i A'),
            $ticket->updated_at->format('M d, Y - h:i A'),
        ];
    }
}
