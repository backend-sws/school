<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('hr_staff_attendances')) {
            return;
        }

        Schema::table('hr_staff_attendances', function (Blueprint $table) {
            if (!Schema::hasColumn('hr_staff_attendances', 'check_in_at')) {
                $table->timestamp('check_in_at')->nullable()->after('remarks');
                $table->decimal('check_in_lat', 10, 7)->nullable()->after('check_in_at');
                $table->decimal('check_in_lng', 10, 7)->nullable()->after('check_in_lat');
                $table->integer('check_in_accuracy_meters')->nullable()->after('check_in_lng');
                $table->integer('check_in_distance_meters')->nullable()->after('check_in_accuracy_meters');
                $table->string('check_in_photo_path')->nullable()->after('check_in_distance_meters');

                $table->timestamp('check_out_at')->nullable()->after('check_in_photo_path');
                $table->decimal('check_out_lat', 10, 7)->nullable()->after('check_out_at');
                $table->decimal('check_out_lng', 10, 7)->nullable()->after('check_out_lat');
                $table->integer('check_out_accuracy_meters')->nullable()->after('check_out_lng');
                $table->integer('check_out_distance_meters')->nullable()->after('check_out_accuracy_meters');
                $table->string('check_out_photo_path')->nullable()->after('check_out_distance_meters');

                $table->string('photo_disk', 32)->nullable()->default('r2')->after('check_out_photo_path');
                $table->string('source', 32)->default('manual')->after('photo_disk');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('hr_staff_attendances')) {
            return;
        }

        $columns = [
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

        Schema::table('hr_staff_attendances', function (Blueprint $table) use ($columns) {
            foreach ($columns as $col) {
                if (Schema::hasColumn('hr_staff_attendances', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
