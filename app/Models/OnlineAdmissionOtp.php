<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OnlineAdmissionOtp extends Model
{
    public $timestamps = false;

    protected $table = 'online_admission_otps';

    protected $fillable = [
        'institution_id',
        'mobile',
        'application_no',
        'otp',
        'expires_at',
        'verified_at',
        'attempts',
        'created_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'verified_at' => 'datetime',
        'created_at' => 'datetime',
        'attempts' => 'integer',
    ];
}
