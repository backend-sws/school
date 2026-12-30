<?php

namespace App\Http\Controllers\Api\V1\HR;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\HR\Holiday;
use App\Models\HR\StaffAttendance;
use App\Models\Setting;
use App\Models\StaffProfile;
use App\Models\User;
use App\Support\InstitutionContext;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;

/**
 * @OA\Tag(name="Staff Self Attendance", description="Staff & Teacher GPS Geofenced Check-In / Check-Out with Live Selfie")
 */
class StaffSelfAttendanceController extends BaseController
{
    private const SETTING_KEYS = [
        'staff_self_attendance_enabled',
        'campus_latitude',
        'campus_longitude',
        'geofence_radius_meters',
        'require_live_photo',
        'allow_self_checkout',
        'half_day_after_time',
    ];

    /**
     * @OA\Get(
     *     path="/staff/self-attendance/status",
     *     summary="Get today's self check-in/out status, campus geofence config, and monthly stats",
     *     tags={"Staff Self Attendance"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Response(
     *         response=200,
     *         description="Self attendance status payload",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="data", type="object",
     *                 @OA\Property(property="date", type="string", example="2026-12-30"),
     *                 @OA\Property(property="staff", type="object",
     *                     @OA\Property(property="user_id", type="integer", example=12),
     *                     @OA\Property(property="name", type="string", example="Ravi Sharma"),
     *                     @OA\Property(property="employee_id", type="string", example="EMP-012"),
     *                     @OA\Property(property="designation", type="string", example="TGT Mathematics")
     *                 ),
     *                 @OA\Property(property="config", type="object",
     *                     @OA\Property(property="enabled", type="boolean", example=true),
     *                     @OA\Property(property="geofence_configured", type="boolean", example=true),
     *                     @OA\Property(property="campus_latitude", type="number", format="float", example=25.5941),
     *                     @OA\Property(property="campus_longitude", type="number", format="float", example=85.1376),
     *                     @OA\Property(property="geofence_radius_meters", type="integer", example=150),
     *                     @OA\Property(property="require_live_photo", type="boolean", example=true),
     *                     @OA\Property(property="allow_self_checkout", type="boolean", example=true)
     *                 ),
     *                 @OA\Property(property="today_record", type="object", nullable=true)
     *             )
     *         )
     *     ),
     *     @OA\Response(response=403, description="Only staff accounts can access self attendance")
     * )
     *
     * Get today's check-in/out status, monthly stats, and campus geofence config for logged-in staff.
     */
    public function status(Request $request): JsonResponse
    {
        $user = $request->user();
        $institutionId = $this->resolveInstitutionId($user);
        $staffProfile = $this->resolveStaffProfile($user, $institutionId);

        if (!$staffProfile) {
            return $this->forbidden('Self attendance is only available for staff and faculty accounts.');
        }

        $today = Carbon::today()->toDateString();
        $config = $this->getGeofenceConfig($institutionId);

        $todayRecord = StaffAttendance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $user->id)
            ->whereDate('date', $today)
            ->first();

        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $monthEnd = Carbon::now()->endOfMonth()->toDateString();
        $monthRecords = StaffAttendance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $user->id)
            ->whereBetween('date', [$monthStart, $monthEnd])
            ->get();

        $isSunday = Carbon::today()->isSunday();
        $holiday = $this->findHolidayForDate($institutionId, $today);

        return $this->success([
            'date' => $today,
            'staff' => [
                'user_id' => $user->id,
                'name' => $user->name,
                'employee_id' => $staffProfile->employee_id ?: sprintf('EMP-%03d', $user->id),
                'designation' => $staffProfile->designation ?? 'Staff',
                'has_left' => $staffProfile->hasLeftOnOrBefore($today),
            ],
            'config' => $config,
            'meta' => [
                'is_sunday' => $isSunday,
                'is_holiday' => (bool) $holiday,
                'holiday_name' => $holiday?->name,
            ],
            'today_record' => $todayRecord ? $this->formatRecord($todayRecord) : null,
            'month_summary' => [
                'present' => $monthRecords->where('status', 'present')->count(),
                'half_day' => $monthRecords->where('status', 'half_day')->count(),
                'absent' => $monthRecords->where('status', 'absent')->count(),
                'on_leave' => $monthRecords->where('status', 'on_leave')->count(),
                'self_marked' => $monthRecords->where('source', 'self_geo')->count(),
            ],
        ]);
    }

    /**
     * @OA\Get(
     *     path="/staff/self-attendance/history",
     *     summary="Get monthly check-in/out history for logged-in staff",
     *     tags={"Staff Self Attendance"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Parameter(name="month", in="query", required=false, description="YYYY-MM format", @OA\Schema(type="string", example="2026-12")),
     *     @OA\Response(response=200, description="List of check-in/out attendance records"),
     *     @OA\Response(response=403, description="Forbidden")
     * )
     *
     * Staff monthly / recent check-in & check-out history.
     */
    public function history(Request $request): JsonResponse
    {
        $user = $request->user();
        $institutionId = $this->resolveInstitutionId($user);
        $staffProfile = $this->resolveStaffProfile($user, $institutionId);

        if (!$staffProfile) {
            return $this->forbidden('Self attendance is only available for staff and faculty accounts.');
        }

        $month = $request->get('month');
        $query = StaffAttendance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $user->id);

        if ($month && preg_match('/^\d{4}-\d{2}$/', $month)) {
            $start = Carbon::parse($month . '-01')->startOfMonth()->toDateString();
            $end = Carbon::parse($month . '-01')->endOfMonth()->toDateString();
            $query->whereBetween('date', [$start, $end]);
        } else {
            $query->whereDate('date', '>=', Carbon::now()->subDays(31)->toDateString());
        }

        $records = $query->orderByDesc('date')->get()->map(fn ($r) => $this->formatRecord($r))->values();

        return $this->success($records);
    }

    /**
     * @OA\Post(
     *     path="/staff/self-attendance/check-in",
     *     summary="Submit staff Check-In inside campus GPS boundary with live selfie",
     *     tags={"Staff Self Attendance"},
     *     security={{"cookieAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\MediaType(
     *             mediaType="multipart/form-data",
     *             @OA\Schema(
     *                 required={"latitude", "longitude"},
     *                 @OA\Property(property="latitude", type="number", format="float", example=25.59425),
     *                 @OA\Property(property="longitude", type="number", format="float", example=85.13765),
     *                 @OA\Property(property="accuracy_meters", type="integer", example=14),
     *                 @OA\Property(property="photo", type="string", format="binary", description="Live camera photo (jpg, jpeg, png, webp, max 4MB)"),
     *                 @OA\Property(property="remarks", type="string", example="Morning assembly duty")
     *             )
     *         )
     *     ),
     *     @OA\Response(response=200, description="Checked in successfully"),
     *     @OA\Response(response=409, description="Already checked in or marked on leave today"),
     *     @OA\Response(response=422, description="Outside geofence boundary or missing required photo")
     * )
     *
     * Check-In within campus GPS boundary with live selfie capture.
     */
    public function checkIn(Request $request): JsonResponse
    {
        $user = $request->user();
        $institutionId = $this->resolveInstitutionId($user);
        $staffProfile = $this->resolveStaffProfile($user, $institutionId);

        if (!$staffProfile) {
            return $this->forbidden('Only staff members can check in.');
        }

        $today = Carbon::today()->toDateString();
        if ($staffProfile->hasLeftOnOrBefore($today)) {
            return $this->error('Your employment record shows an inactive/leaving date.', 422);
        }

        $config = $this->getGeofenceConfig($institutionId);
        if (!$config['enabled']) {
            return $this->error('Self check-in is not enabled by your institution.', 422);
        }
        if (!$config['geofence_configured']) {
            return $this->error('Campus GPS coordinates are not configured yet. Please contact Admin.', 422);
        }

        $photoRule = ($config['require_live_photo'] ? 'required' : 'nullable') . '|image|mimes:jpg,jpeg,png,webp|max:4096';
        $validated = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy_meters' => 'nullable|numeric|min:0|max:5000',
            'photo' => $photoRule,
            'remarks' => 'nullable|string|max:255',
        ]);

        if (isset($validated['accuracy_meters']) && (float) $validated['accuracy_meters'] > 1000) {
            return $this->error(
                'GPS accuracy is too weak (' . (int) round((float) $validated['accuracy_meters']) . 'm). Please enable high-accuracy location and retry.',
                422
            );
        }

        $distance = self::calculateDistanceMeters(
            (float) $validated['latitude'],
            (float) $validated['longitude'],
            (float) $config['campus_latitude'],
            (float) $config['campus_longitude']
        );

        if ($distance > (int) $config['geofence_radius_meters']) {
            return $this->error(
                "You are {$distance}m away from campus. Please move within the {$config['geofence_radius_meters']}m boundary to check in.",
                422,
                [
                    'distance_meters' => $distance,
                    'allowed_radius_meters' => (int) $config['geofence_radius_meters'],
                ]
            );
        }

        $existing = StaffAttendance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $user->id)
            ->whereDate('date', $today)
            ->first();

        if ($existing && $existing->status === 'on_leave') {
            return $this->error('You are already marked On Leave for today.', 409);
        }
        if ($existing && $existing->check_in_at !== null) {
            return $this->error('You have already checked in today.', 409);
        }

        $photoPath = null;
        $photoDisk = $existing?->photo_disk ?? 'r2';
        if ($request->hasFile('photo')) {
            [$photoPath, $photoDisk] = $this->storeCapture($request->file('photo'), $institutionId, $user->id, 'checkin');
        }

        $now = Carbon::now();
        $status = 'present';
        if (!empty($config['half_day_after_time']) && preg_match('/^\d{2}:\d{2}$/', $config['half_day_after_time'])) {
            if ($now->format('H:i') > $config['half_day_after_time']) {
                $status = 'half_day';
            }
        }

        $record = StaffAttendance::updateOrCreate(
            [
                'institution_id' => $institutionId,
                'user_id' => $user->id,
                'date' => $today,
            ],
            [
                'status' => $status,
                'remarks' => $validated['remarks'] ?? $existing?->remarks,
                'check_in_at' => $now,
                'check_in_lat' => (float) $validated['latitude'],
                'check_in_lng' => (float) $validated['longitude'],
                'check_in_accuracy_meters' => isset($validated['accuracy_meters']) ? (int) round((float) $validated['accuracy_meters']) : null,
                'check_in_distance_meters' => $distance,
                'check_in_photo_path' => $photoPath,
                'photo_disk' => $photoDisk,
                'source' => 'self_geo',
            ]
        );

        return $this->success($this->formatRecord($record), 'Checked in successfully.');
    }

    /**
     * @OA\Post(
     *     path="/staff/self-attendance/check-out",
     *     summary="Submit staff Check-Out inside campus GPS boundary with live selfie",
     *     tags={"Staff Self Attendance"},
     *     security={{"cookieAuth":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\MediaType(
     *             mediaType="multipart/form-data",
     *             @OA\Schema(
     *                 required={"latitude", "longitude"},
     *                 @OA\Property(property="latitude", type="number", format="float", example=25.59425),
     *                 @OA\Property(property="longitude", type="number", format="float", example=85.13765),
     *                 @OA\Property(property="accuracy_meters", type="integer", example=12),
     *                 @OA\Property(property="photo", type="string", format="binary", description="Live camera photo (jpg, jpeg, png, webp, max 4MB)")
     *             )
     *         )
     *     ),
     *     @OA\Response(response=200, description="Checked out successfully"),
     *     @OA\Response(response=409, description="Already checked out today"),
     *     @OA\Response(response=422, description="Not checked in yet or outside geofence boundary")
     * )
     *
     * Check-Out within campus GPS boundary with live selfie capture.
     */
    public function checkOut(Request $request): JsonResponse
    {
        $user = $request->user();
        $institutionId = $this->resolveInstitutionId($user);
        $staffProfile = $this->resolveStaffProfile($user, $institutionId);

        if (!$staffProfile) {
            return $this->forbidden('Only staff members can check out.');
        }

        $config = $this->getGeofenceConfig($institutionId);
        if (!$config['enabled']) {
            return $this->error('Self attendance is not enabled by your institution.', 422);
        }
        if (!$config['allow_self_checkout']) {
            return $this->error('Self check-out is disabled by your institution.', 422);
        }
        if (!$config['geofence_configured']) {
            return $this->error('Campus GPS coordinates are not configured yet.', 422);
        }

        $today = Carbon::today()->toDateString();
        $record = StaffAttendance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $user->id)
            ->whereDate('date', $today)
            ->first();

        if (!$record || $record->check_in_at === null) {
            return $this->error('Please check in before checking out.', 422);
        }
        if ($record->check_out_at !== null) {
            return $this->error('You have already checked out today.', 409);
        }

        $photoRule = ($config['require_live_photo'] ? 'required' : 'nullable') . '|image|mimes:jpg,jpeg,png,webp|max:4096';
        $validated = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy_meters' => 'nullable|numeric|min:0|max:5000',
            'photo' => $photoRule,
        ]);

        if (isset($validated['accuracy_meters']) && (float) $validated['accuracy_meters'] > 1000) {
            return $this->error(
                'GPS accuracy is too weak (' . (int) round((float) $validated['accuracy_meters']) . 'm). Please retry in an open area.',
                422
            );
        }

        $distance = self::calculateDistanceMeters(
            (float) $validated['latitude'],
            (float) $validated['longitude'],
            (float) $config['campus_latitude'],
            (float) $config['campus_longitude']
        );

        if ($distance > (int) $config['geofence_radius_meters']) {
            return $this->error(
                "You are {$distance}m away from campus. Please move within the {$config['geofence_radius_meters']}m boundary to check out.",
                422,
                [
                    'distance_meters' => $distance,
                    'allowed_radius_meters' => (int) $config['geofence_radius_meters'],
                ]
            );
        }

        $photoPath = null;
        $photoDisk = $record->photo_disk ?? 'r2';
        if ($request->hasFile('photo')) {
            [$photoPath, $photoDisk] = $this->storeCapture($request->file('photo'), $institutionId, $user->id, 'checkout');
        }

        $record->update([
            'check_out_at' => Carbon::now(),
            'check_out_lat' => (float) $validated['latitude'],
            'check_out_lng' => (float) $validated['longitude'],
            'check_out_accuracy_meters' => isset($validated['accuracy_meters']) ? (int) round((float) $validated['accuracy_meters']) : null,
            'check_out_distance_meters' => $distance,
            'check_out_photo_path' => $photoPath,
            'photo_disk' => $photoDisk,
        ]);

        return $this->success($this->formatRecord($record->fresh()), 'Checked out successfully.');
    }

    /**
     * Haversine great-circle distance between two coordinates in meters.
     */
    public static function calculateDistanceMeters(float $lat1, float $lng1, float $lat2, float $lng2): int
    {
        $earthRadius = 6371000.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) * sin($dLng / 2);
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return (int) round($earthRadius * $c);
    }

    private function resolveInstitutionId(User $user): int
    {
        return (int) ($user->activeInstitutionId() ?? InstitutionContext::getActiveInstitutionId($user) ?? config('ems.default_institution_id', 1));
    }

    private function resolveStaffProfile(User $user, int $institutionId): ?StaffProfile
    {
        return StaffProfile::withoutGlobalScope('institution_scope')
            ->where('user_id', $user->id)
            ->when($institutionId > 0, fn ($q) => $q->where('institution_id', $institutionId))
            ->first();
    }

    private function getGeofenceConfig(int $institutionId): array
    {
        $settings = Setting::withoutGlobalScope('institution_scope')
            ->where('institution_id', $institutionId)
            ->whereIn('setting_key', self::SETTING_KEYS)
            ->pluck('setting_value', 'setting_key');

        $latRaw = $settings->get('campus_latitude');
        $lngRaw = $settings->get('campus_longitude');
        $geofenceConfigured = is_numeric($latRaw) && is_numeric($lngRaw);

        $radiusRaw = $settings->get('geofence_radius_meters');
        $radius = is_numeric($radiusRaw) ? min(5000, max(25, (int) $radiusRaw)) : 150;

        $enabled = filter_var($settings->get('staff_self_attendance_enabled', 'false'), FILTER_VALIDATE_BOOLEAN);
        $requirePhoto = $settings->has('require_live_photo')
            ? filter_var($settings->get('require_live_photo'), FILTER_VALIDATE_BOOLEAN)
            : true;
        $allowCheckout = $settings->has('allow_self_checkout')
            ? filter_var($settings->get('allow_self_checkout'), FILTER_VALIDATE_BOOLEAN)
            : true;
        $halfDayAfter = $settings->get('half_day_after_time');

        return [
            'enabled' => $enabled,
            'geofence_configured' => $geofenceConfigured,
            'campus_latitude' => $geofenceConfigured ? (float) $latRaw : null,
            'campus_longitude' => $geofenceConfigured ? (float) $lngRaw : null,
            'geofence_radius_meters' => $radius,
            'require_live_photo' => $requirePhoto,
            'allow_self_checkout' => $allowCheckout,
            'half_day_after_time' => !empty($halfDayAfter) ? (string) $halfDayAfter : null,
        ];
    }

    /**
     * Upload photo to R2, safely falling back to local public disk when R2 is unavailable.
     *
     * @return array{0: string, 1: string}
     */
    private function storeCapture(UploadedFile $file, int $institutionId, int $userId, string $prefix): array
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $filename = $prefix . '_' . date('Ymd_His') . '_' . uniqid() . '.' . $ext;
        $r2Path = "staff-attendance/{$institutionId}/{$userId}/{$filename}";

        try {
            $r2Service = app(\App\Services\R2Service::class);
            $r2Service->put($r2Path, fopen($file->getRealPath(), 'r'), $file->getMimeType() ?: 'image/jpeg');
            return [$r2Path, 'r2'];
        } catch (\Throwable) {
            $folder = "staff-attendance/{$institutionId}/{$userId}";
            $localPath = $file->storeAs($folder, $filename, 'public');
            return [$localPath, 'public'];
        }
    }

    private function findHolidayForDate(int $institutionId, string $date): ?Holiday
    {
        $year = Carbon::parse($date)->year;

        return Holiday::query()
            ->where('institution_id', $institutionId)
            ->where(function ($q) use ($year) {
                $q->where('year', $year)->orWhere('is_recurring', true);
            })
            ->get()
            ->first(function ($h) use ($date, $year) {
                $rawDate = $h->getRawOriginal('date');
                if ($h->is_recurring && $rawDate) {
                    $parts = explode('-', $rawDate);
                    if (count($parts) === 3) {
                        $rawDate = sprintf('%04d-%02d-%02d', (int) $year, (int) $parts[1], (int) $parts[2]);
                    }
                }
                return $rawDate === $date;
            });
    }

    private function formatRecord(StaffAttendance $r): array
    {
        return [
            'id' => $r->id,
            'date' => $r->date?->format('Y-m-d'),
            'status' => $r->status,
            'source' => $r->source ?? 'manual',
            'remarks' => $r->remarks,
            'check_in_at' => $r->check_in_at?->toIso8601String(),
            'check_in_time' => $r->check_in_at?->format('h:i A'),
            'check_in_distance_meters' => $r->check_in_distance_meters,
            'check_in_photo_url' => $r->check_in_photo_url,
            'check_out_at' => $r->check_out_at?->toIso8601String(),
            'check_out_time' => $r->check_out_at?->format('h:i A'),
            'check_out_distance_meters' => $r->check_out_distance_meters,
            'check_out_photo_url' => $r->check_out_photo_url,
        ];
    }
}
