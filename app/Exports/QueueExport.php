<?php
//app\Exports\QueueExport.php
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

    public function headings(): array
    {
        return [
            'Ticket Number',
            'Type',
            'Department/Service',
            'Status',
            'Date & Time Generated',
            'Date & Time Completed',
        ];
    }

    public function map($ticket): array
    {
        return [
            $ticket->ticket_number,
            strtoupper($ticket->type ?? 'REGULAR'),
            $ticket->service->name ?? 'Unknown',
            strtoupper($ticket->status),
            Carbon::parse($ticket->created_at)->timezone('Asia/Manila')->format('M d, Y, h:i A'),
            $ticket->status === 'completed'
                ? Carbon::parse($ticket->updated_at)->timezone('Asia/Manila')->format('M d, Y, h:i A')
                : '-',
        ];
    }
}
