<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('online_applications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('institution_id')->index();
            $table->unsignedBigInteger('session_id')->nullable()->index();
            $table->unsignedBigInteger('stream_id')->nullable()->index(); // Class or Stream
            $table->string('application_no', 50)->unique();
            $table->string('roll_no', 50)->nullable()->index();

            // Personal Information
            $table->string('applicant_name', 150);
            $table->date('dob');
            $table->string('gender', 20)->default('Male');
            $table->string('category', 50)->default('General');
            $table->string('caste', 50)->nullable();
            $table->string('religion', 50)->nullable();
            $table->string('nationality', 50)->default('Indian');
            $table->string('blood_group', 10)->nullable();
            $table->string('aadhaar_no', 20)->nullable();

            // Contact
            $table->string('mobile', 20)->index();
            $table->string('email', 150)->nullable();

            // Parents / Guardians
            $table->string('father_name', 150);
            $table->string('father_mobile', 20)->nullable();
            $table->string('father_occupation', 100)->nullable();
            $table->string('father_qualification', 100)->nullable();
            $table->string('mother_name', 150);
            $table->string('mother_occupation', 100)->nullable();

            // Academic Background
            $table->string('previous_school_name', 200)->nullable();
            $table->string('previous_board', 100)->nullable();
            $table->decimal('previous_marks', 5, 2)->nullable();
            $table->boolean('has_tc')->default(false);

            // Document Paths (Cloudflare R2)
            $table->string('photo_url', 500)->nullable();
            $table->string('document_marksheet_url', 500)->nullable();
            $table->string('document_tc_url', 500)->nullable();
            $table->string('document_aadhaar_url', 500)->nullable();

            // Address & Services Snapshots
            $table->json('address_data')->nullable();
            $table->json('services_data')->nullable();

            // Application Fee & Statuses
            $table->decimal('application_fee', 10, 2)->default(0);
            $table->string('payment_status', 30)->default('free'); // free, offline_pending, paid, waived
            $table->string('screening_status', 30)->default('submitted'); // submitted, verified, admit_card_issued, exam_completed, selected, waitlisted, rejected, admitted

            // Entrance Exam & Admit Card
            $table->string('exam_title', 200)->nullable();
            $table->string('exam_center', 200)->nullable();
            $table->dateTime('exam_datetime')->nullable();
            $table->string('exam_reporting_time', 50)->nullable();
            $table->text('exam_instructions')->nullable();
            $table->decimal('exam_marks', 5, 2)->nullable();
            $table->integer('exam_rank')->nullable();
            $table->text('exam_remarks')->nullable();

            // Admin Review
            $table->text('admin_notes')->nullable();
            $table->unsignedBigInteger('converted_application_id')->nullable();
            $table->dateTime('converted_at')->nullable();

            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('online_applications');
    }
};
