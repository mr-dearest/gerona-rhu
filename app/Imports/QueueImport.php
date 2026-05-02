<?php

namespace App\Imports;

use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Carbon\Carbon;

class QueueImport implements ToModel, WithStartRow
{
    /**
     * Start reading from row 2 to skip the Column Headers.
     */
    public function startRow(): int
    {
        return 2;
    }

    /**
     * @param array $row
     *
     * @return \Illuminate\Database\Eloquent\Model|null
     */
    public function model(array $row)
    {
        // Prevent crashing on empty rows at the bottom of an Excel sheet
        if (!isset($row[0]) || !isset($row[1])) {
            return null;
        }

        // 1. Look up the relational ID based on the string from the Excel file
        $service = ServiceSetting::where('name', $row[1])->first();

        // 2. Convert the exported Manila time string back to UTC for the database
        $createdAt = Carbon::parse($row[3], 'Asia/Manila')->setTimezone('UTC');

        // 3. Handle the 'Completed Time' which might be a '-' if it was never completed
        $updatedAt = $row[4] !== '-'
            ? Carbon::parse($row[4], 'Asia/Manila')->setTimezone('UTC')
            : $createdAt;

        // 4. Restore the data!
        return new QueueTicket([
            'ticket_number' => $row[0],
            'service_id'    => $service ? $service->id : 1, // Safe fallback
            'status'        => strtolower($row[2]),
            'created_at'    => $createdAt,
            'updated_at'    => $updatedAt,
        ]);
    }
}
