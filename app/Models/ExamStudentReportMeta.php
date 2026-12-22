<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExamStudentReportMeta extends Model
{
    use HasFactory;

    protected $fillable = [
        'exam_id',
        'lms_class_id',
        'student_profile_id',
        'teacher_remarks',
        'drawing_grade',
        'behaviour_grade',
        'cleanliness_grade',
        'total_working_days',
        'total_attendance',
        'updated_by',
    ];

    protected $casts = [
        'total_working_days' => 'integer',
        'total_attendance' => 'integer',
    ];

    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }

    public function lmsClass()
    {
        return $this->belongsTo(LmsClass::class, 'lms_class_id');
    }

    public function studentProfile()
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
