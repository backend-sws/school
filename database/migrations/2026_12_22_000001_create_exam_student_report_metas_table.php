<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_student_report_metas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('lms_class_id')->nullable()->constrained('lms_classes')->nullOnDelete();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->string('teacher_remarks', 255)->nullable();
            $table->string('drawing_grade', 30)->nullable();
            $table->string('behaviour_grade', 30)->nullable();
            $table->string('cleanliness_grade', 30)->nullable();
            $table->unsignedInteger('total_working_days')->nullable();
            $table->unsignedInteger('total_attendance')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['exam_id', 'student_profile_id'], 'exam_student_report_meta_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_student_report_metas');
    }
};
