<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('lms_test_attempts')) {
            return;
        }

        Schema::table('lms_test_attempts', function (Blueprint $table) {
            if (!Schema::hasColumn('lms_test_attempts', 'question_scores')) {
                $table->json('question_scores')->nullable()->after('answers_snapshot');
                $table->text('feedback')->nullable()->after('question_scores');
                $table->unsignedBigInteger('graded_by')->nullable()->after('feedback');
                $table->timestamp('graded_at')->nullable()->after('graded_by');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('lms_test_attempts')) {
            return;
        }

        Schema::table('lms_test_attempts', function (Blueprint $table) {
            foreach (['question_scores', 'feedback', 'graded_by', 'graded_at'] as $col) {
                if (Schema::hasColumn('lms_test_attempts', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
