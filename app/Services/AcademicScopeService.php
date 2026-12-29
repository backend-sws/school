<?php

namespace App\Services;

use App\Models\ClassSubjectAllocation;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Centralized class-wise and subject-wise access scoping for Academics
 * (LMS, Attendance, and Examination).
 *
 * Users holding an institution-wide bypass ability (e.g. `view_all_lms_classes`,
 * `view_all_attendance`, `view_all_exams`, `enter_all_marks`) or `super_admin`
 * retain full institution access. Scoped staff/teachers only see and act on
 * classes where they are the class teacher, enrolled as `teacher`, or assigned
 * as `instructor_id` on a `class_subject_allocations` row.
 */
class AcademicScopeService
{
    /**
     * Determine whether the user is assigned as a class teacher (or enrolled teacher) for a class.
     */
    public static function isUserClassTeacher(User $user, LmsClass $class): bool
    {
        if ((int) $class->class_teacher_id === (int) $user->id) {
            return true;
        }

        return LmsClassEnrollment::query()
            ->where('lms_class_id', $class->id)
            ->where('user_id', $user->id)
            ->where('role', 'teacher')
            ->where('status', 'active')
            ->exists();
    }

    /**
     * Determine whether the user is assigned to teach the given subject in this class's stream+session.
     */
    public static function isUserSubjectInstructor(User $user, LmsClass $class, int $subjectId): bool
    {
        if (!$class->stream_id || !$class->session_id) {
            return false;
        }

        return ClassSubjectAllocation::query()
            ->where('stream_id', $class->stream_id)
            ->where('session_id', $class->session_id)
            ->where('subject_id', $subjectId)
            ->where('instructor_id', $user->id)
            ->exists();
    }

    /**
     * Determine whether the user is assigned to a class (class teacher, teacher enrollment, or any subject instructor).
     */
    public static function isUserAssignedToClass(User $user, LmsClass $class): bool
    {
        if (self::isUserClassTeacher($user, $class)) {
            return true;
        }

        if (!$class->stream_id || !$class->session_id) {
            return false;
        }

        return ClassSubjectAllocation::query()
            ->where('stream_id', $class->stream_id)
            ->where('session_id', $class->session_id)
            ->where('instructor_id', $user->id)
            ->exists();
    }

    /**
     * Scope an LmsClass query to only classes assigned to the user unless they hold a bypass ability.
     *
     * @param  string|array<string>  $bypassAbilities
     */
    public static function scopeClassesForUser(Builder $query, User $user, string|array $bypassAbilities): Builder
    {
        $abilities = is_array($bypassAbilities) ? $bypassAbilities : [$bypassAbilities];
        if ($user->isSuperAdmin() || $user->hasAnyAbility($abilities)) {
            return $query;
        }

        $userId = (int) $user->id;

        return $query->where(function (Builder $q) use ($userId) {
            $q->where('lms_classes.class_teacher_id', $userId)
                ->orWhereHas('enrollments', fn ($eq) => $eq
                    ->where('user_id', $userId)
                    ->where('role', 'teacher')
                    ->where('status', 'active'))
                ->orWhereExists(function ($sub) use ($userId) {
                    $sub->selectRaw(1)
                        ->from('class_subject_allocations as csa')
                        ->whereColumn('csa.stream_id', 'lms_classes.stream_id')
                        ->whereColumn('csa.session_id', 'lms_classes.session_id')
                        ->where('csa.instructor_id', $userId);
                });
        });
    }

    /**
     * Return IDs of all classes assigned to the user (optionally within an institution).
     *
     * @return array<int>
     */
    public static function getAssignedClassIds(User $user, ?int $institutionId = null): array
    {
        $query = LmsClass::query();
        if ($institutionId) {
            $query->where('institution_id', $institutionId);
        }

        $userId = (int) $user->id;

        return $query->where(function (Builder $q) use ($userId) {
            $q->where('lms_classes.class_teacher_id', $userId)
                ->orWhereHas('enrollments', fn ($eq) => $eq
                    ->where('user_id', $userId)
                    ->where('role', 'teacher')
                    ->where('status', 'active'))
                ->orWhereExists(function ($sub) use ($userId) {
                    $sub->selectRaw(1)
                        ->from('class_subject_allocations as csa')
                        ->whereColumn('csa.stream_id', 'lms_classes.stream_id')
                        ->whereColumn('csa.session_id', 'lms_classes.session_id')
                        ->where('csa.instructor_id', $userId);
                });
        })->pluck('lms_classes.id')->map(fn ($id) => (int) $id)->all();
    }

    /**
     * Determine whether a staff/teacher user can view a student's academic records.
     */
    public static function canUserAccessStudent(User $user, int $studentUserId, ?int $institutionId = null): bool
    {
        if ($user->isSuperAdmin() || $user->hasAnyAbility(['view_students', 'view_all_lms_classes', 'manage_lms_enrollments'])) {
            return true;
        }

        $assignedClassIds = self::getAssignedClassIds($user, $institutionId);
        if (empty($assignedClassIds)) {
            return false;
        }

        return LmsClassEnrollment::query()
            ->where('user_id', $studentUserId)
            ->where('role', 'student')
            ->whereIn('lms_class_id', $assignedClassIds)
            ->exists();
    }
}
