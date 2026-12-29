<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('staff_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('staff_profiles', 'blood_group')) {
                $table->string('blood_group', 15)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'father_spouse_name')) {
                $table->string('father_spouse_name', 150)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'marital_status')) {
                $table->string('marital_status', 30)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'pan_no')) {
                $table->string('pan_no', 20)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'alternate_mobile')) {
                $table->string('alternate_mobile', 20)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'experience_years')) {
                $table->decimal('experience_years', 4, 1)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'previous_organization')) {
                $table->string('previous_organization', 200)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'emergency_contact_name')) {
                $table->string('emergency_contact_name', 150)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'emergency_contact_relation')) {
                $table->string('emergency_contact_relation', 50)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'emergency_contact_phone')) {
                $table->string('emergency_contact_phone', 20)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'address')) {
                $table->text('address')->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'city')) {
                $table->string('city', 100)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'state')) {
                $table->string('state', 100)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'pincode')) {
                $table->string('pincode', 12)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'bank_name')) {
                $table->string('bank_name', 150)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'bank_account_no')) {
                $table->string('bank_account_no', 50)->nullable();
            }
            if (!Schema::hasColumn('staff_profiles', 'bank_ifsc')) {
                $table->string('bank_ifsc', 20)->nullable();
            }
        });

        if (!Schema::hasTable('staff_documents')) {
            Schema::create('staff_documents', function (Blueprint $table) {
                $table->id();
                $table->foreignId('staff_profile_id')->constrained('staff_profiles')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('institution_id')->constrained('institutions')->cascadeOnDelete();
                $table->string('doc_type', 100);
                $table->string('doc_title', 150)->nullable();
                $table->string('file_url', 500);
                $table->string('remarks', 255)->nullable();
                $table->timestamps();

                $table->index(['staff_profile_id', 'doc_type']);
                $table->index(['user_id', 'institution_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_documents');

        $cols = [
            'blood_group',
            'father_spouse_name',
            'marital_status',
            'pan_no',
            'alternate_mobile',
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
        ];
        Schema::table('staff_profiles', function (Blueprint $table) use ($cols) {
            foreach ($cols as $col) {
                if (Schema::hasColumn('staff_profiles', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
