<?php
//app\Imports\QueueImport.php
namespace App\Imports;

use App\Models\QueueTicket;
use App\Models\ServiceSetting;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Carbon\Carbon;

class QueueImport implements ToModel, WithStartRow
{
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
        if (!isset($row[0]) || !isset($row[2])) {
            return null;
        }

        $service = ServiceSetting::where('name', $row[2])->first();

        $createdAt = Carbon::parse($row[4], 'Asia/Manila')->setTimezone('UTC');

        $updatedAt = (isset($row[5]) && $row[5] !== '-')
            ? Carbon::parse($row[5], 'Asia/Manila')->setTimezone('UTC')
            : $createdAt;

        $type = (isset($row[1]) && strtoupper(trim($row[1])) === 'PRIORITY')
            ? 'Priority'
            : 'Regular';

        return new QueueTicket([
            'ticket_number' => $row[0],
            'type'          => $type,
            'service_id'    => $service ? $service->id : 1,
            'status'        => strtolower($row[3]),
            'created_at'    => $createdAt,
            'updated_at'    => $updatedAt,
        ]);
    }
}
