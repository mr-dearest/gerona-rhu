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

        if (!isset($row[0]) || !isset($row[1])) {
            return null;
        }

        $service = ServiceSetting::where('name', $row[1])->first();

        $createdAt = Carbon::parse($row[3], 'Asia/Manila')->setTimezone('UTC');

        $updatedAt = $row[4] !== '-'
            ? Carbon::parse($row[4], 'Asia/Manila')->setTimezone('UTC')
            : $createdAt;

        return new QueueTicket([
            'ticket_number' => $row[0],
            'service_id'    => $service ? $service->id : 1,
            'status'        => strtolower($row[2]),
            'created_at'    => $createdAt,
            'updated_at'    => $updatedAt,
        ]);
    }
}
