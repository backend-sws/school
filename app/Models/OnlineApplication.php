<?php

namespace App\Models;

use App\Traits\BelongsToDefaultInstitution;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OnlineApplication extends Model
{
    use HasFactory, BelongsToDefaultInstitution;

    protected $table = 'online_applications';

    protected $fillable = [
        'institution_id',
        'session_id',
        'stream_id',
        'application_no',
        'roll_no',
        'applicant_name',
        'dob',
        'gender',
        'category',
        'caste',
        'religion',
        'nationality',
        'blood_group',
        'aadhaar_no',
        'mobile',
        'email',
        'father_name',
        'father_mobile',
        'father_occupation',
        'father_qualification',
        'mother_name',
        'mother_occupation',
        'previous_school_name',
        'previous_board',
        'previous_marks',
        'has_tc',
        'photo_url',
        'document_marksheet_url',
        'document_tc_url',
        'document_aadhaar_url',
        'address_data',
        'services_data',
        'application_fee',
        'payment_status',
        'screening_status',
        'exam_title',
        'exam_center',
        'exam_datetime',
        'exam_reporting_time',
        'exam_instructions',
        'exam_marks',
        'exam_rank',
        'exam_remarks',
        'admin_notes',
        'converted_application_id',
        'converted_at',
        'submitted_at',
    ];

    protected $casts = [
        'dob' => 'date',
        'exam_datetime' => 'datetime',
        'submitted_at' => 'datetime',
        'converted_at' => 'datetime',
        'has_tc' => 'boolean',
        'address_data' => 'array',
        'services_data' => 'array',
        'application_fee' => 'decimal:2',
        'previous_marks' => 'decimal:2',
        'exam_marks' => 'decimal:2',
        'exam_rank' => 'integer',
    ];

    protected $appends = [
        'transport_required',
        'hostel_required',
    ];

    public function getTransportRequiredAttribute(): bool
    {
        return !empty($this->services_data['transport_required']);
    }

    public function getHostelRequiredAttribute(): bool
    {
        return !empty($this->services_data['hostel_required']);
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(Session::class, 'session_id');
    }

    public function stream(): BelongsTo
    {
        return $this->belongsTo(Stream::class, 'stream_id');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(OnlineApplicationTransaction::class, 'online_application_id');
    }

    public function convertedAdmission(): BelongsTo
    {
        return $this->belongsTo(AdmissionApplication::class, 'converted_application_id');
    }

    public function getPhotoUrlAttribute(?string $value): ?string
    {
        return $this->resolveR2Url($value);
    }

    public function getDocumentMarksheetUrlAttribute(?string $value): ?string
    {
        return $this->resolveR2Url($value);
    }

    public function getDocumentTcUrlAttribute(?string $value): ?string
    {
        return $this->resolveR2Url($value);
    }

    public function getDocumentAadhaarUrlAttribute(?string $value): ?string
    {
        return $this->resolveR2Url($value);
    }

    private function resolveR2Url(?string $path): ?string
    {
        if (empty($path)) {
            return null;
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, 'data:') || str_starts_with($path, 'blob:')) {
            return $path;
        }
        $r2Url = config('filesystems.disks.r2.url') ?: env('R2_URL', 'https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev');
        return rtrim($r2Url, '/') . '/' . ltrim($path, '/');
    }
}
