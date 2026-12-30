<?php

namespace App\Models\HR;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffAttendance extends Model
{
    use HasFactory;

    protected $table = 'hr_staff_attendances';

    protected $fillable = [
        'institution_id',
        'user_id',
        'date',
        'status',
        'leave_type_id',
        'remarks',
        'check_in_at',
        'check_in_lat',
        'check_in_lng',
        'check_in_accuracy_meters',
        'check_in_distance_meters',
        'check_in_photo_path',
        'check_out_at',
        'check_out_lat',
        'check_out_lng',
        'check_out_accuracy_meters',
        'check_out_distance_meters',
        'check_out_photo_path',
        'photo_disk',
        'source',
    ];

    protected $casts = [
        'date' => 'date',
        'check_in_at' => 'datetime',
        'check_out_at' => 'datetime',
        'check_in_lat' => 'float',
        'check_in_lng' => 'float',
        'check_in_accuracy_meters' => 'integer',
        'check_in_distance_meters' => 'integer',
        'check_out_lat' => 'float',
        'check_out_lng' => 'float',
        'check_out_accuracy_meters' => 'integer',
        'check_out_distance_meters' => 'integer',
    ];

    protected $appends = [
        'check_in_photo_url',
        'check_out_photo_url',
    ];

    public function getCheckInPhotoUrlAttribute(): ?string
    {
        return $this->resolvePhotoUrl($this->check_in_photo_path);
    }

    public function getCheckOutPhotoUrlAttribute(): ?string
    {
        return $this->resolvePhotoUrl($this->check_out_photo_path);
    }

    private function resolvePhotoUrl(?string $path): ?string
    {
        if (empty($path)) {
            return null;
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }
        if (($this->photo_disk ?? 'r2') === 'public') {
            return '/storage/' . ltrim($path, '/');
        }
        $r2Url = config('filesystems.disks.r2.url');
        if (!empty($r2Url)) {
            return rtrim($r2Url, '/') . '/' . ltrim($path, '/');
        }
        return '/api/v1/r2/asset?path=' . urlencode($path);
    }

    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    public function leaveType()
    {
        return $this->belongsTo(LeaveType::class);
    }
}
