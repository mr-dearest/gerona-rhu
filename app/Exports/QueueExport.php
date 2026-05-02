<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Carbon\Carbon;

class QueueExport implements FromCollection, WithHeadings, WithMapping
{
    protected $tickets;

    public function __construct(Collection $tickets)
    {
        $this->tickets = $tickets;
    }

    public function collection()
    {
        return $this->tickets;
    }

    // 1. Force the exact Column Headers you requested
    public function headings(): array
    {
        return [
            'Ticket Number',
            'Department/Service',
            'Status',
            'Date & Time Generated',
            'Date & Time Completed',
        ];
    }

    // 2. Map the data row by row to match the headers
    public function map($ticket): array
    {
        return [
            $ticket->ticket_number,
            $ticket->department,
            strtoupper($ticket->status),

            // Format to "May 02, 2026, 01:12 PM"
            Carbon::parse($ticket->created_at)->timezone('Asia/Manila')->format('M d, Y, h:i A'),

            // Only show completed time if the status is actually completed
            $ticket->status === 'completed'
                ? Carbon::parse($ticket->updated_at)->timezone('Asia/Manila')->format('M d, Y, h:i A')
                : '-',
        ];
    }
}
