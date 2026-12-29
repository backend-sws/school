<?php

namespace App\Models;

use App\Traits\BelongsToDefaultInstitution;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StaffProfile extends Model
{
    use HasFactory, BelongsToDefaultInstitution;

    protected $table = 'staff_profiles';

    protected $fillable = [
        'user_id',
        'institution_id',
        'category',
        'employee_id',
        'aadhaar_no',
        'pan_no',
        'designation',
        'gender',
        'dob',
        'blood_group',
        'father_spouse_name',
        'marital_status',
        'alternate_mobile',
        'joining_date',
        'leaving_date',
        'leaving_reason',
        'qualification',
        'professional_qualification',
        'appointment_type',
        'trained_status',
        'experience_years',
        'previous_organization',
        'emergency_contact_name',
        'emergency_contact_relation',
        'emergency_contact_phone',
        'address',
        'city',
        'state',
        'pincode',
        'bank_name',
        'bank_account_no',
        'bank_ifsc',
        'bio',
        'photo_url',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'joining_date' => 'date:Y-m-d',
            'leaving_date' => 'date:Y-m-d',
            'dob' => 'date:Y-m-d',
            'status' => 'integer',
            'category' => 'integer',
            'trained_status' => 'boolean',
            'experience_years' => 'float',
        ];
    }

    /** User relationship */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Institution relationship */
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    /** Uploaded staff documents */
    public function documents(): HasMany
    {
        return $this->hasMany(StaffDocument::class, 'staff_profile_id');
    }

    // ─── Status Helpers ─────────────────────────────────────────────────

    public function isActive(): bool { return (int) $this->status === 1; }

    public function isInactive(): bool { return (int) $this->status === 0; }

    public function hasLeftOnOrBefore(?string $date): bool
    {
        if (empty($date)) {
            return false;
        }
        if (!empty($this->leaving_date) && $date >= $this->leaving_date->format('Y-m-d')) {
            return true;
        }
        return false;
    }

    protected static function booted(): void
    {
        static::creating(function (StaffProfile $profile) {
            if (empty(trim($profile->employee_id ?? '')) && !empty($profile->institution_id)) {
                $profile->employee_id = static::generateNextEmployeeId((int) $profile->institution_id);
            }
        });
    }

    public static function generateNextEmployeeId(int $institutionId): string
    {
        $allIds = static::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->whereNotNull('employee_id')
            ->where('employee_id', 'LIKE', 'EMP-%')
            ->pluck('employee_id');

        $maxNumber = 0;
        foreach ($allIds as $idStr) {
            if (preg_match('/EMP-(\d+)/i', $idStr, $m)) {
                $num = (int) $m[1];
                if ($num > $maxNumber) {
                    $maxNumber = $num;
                }
            }
        }

        return sprintf('EMP-%03d', $maxNumber + 1);
    }
}

