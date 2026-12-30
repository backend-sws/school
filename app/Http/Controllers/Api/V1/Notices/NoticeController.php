<?php

namespace App\Http\Controllers\Api\V1\Notices;

use App\Models\LmsClass;
use App\Models\Notice;
use App\Models\Stream;
use App\Notifications\PublicNoticeNotification;
use App\Services\AcademicScopeService;
use App\Services\NoticeService;
use App\Support\InstitutionContext;
use App\Traits\DispatchesRealtimeNotifications;
use App\Http\Controllers\Api\V1\BaseController;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class NoticeController extends BaseController
{
    use DispatchesRealtimeNotifications;

    private $noticeService;

    public function __construct(NoticeService $noticeService)
    {
        $this->noticeService = $noticeService;
    }

    /**
     * @OA\Get(
     * path="/notices",
     * summary="Get list of notices with pair filters",
     * tags={"Notices"},
     * @OA\Parameter(
     * name="target_type",
     * in="query",
     * @OA\Schema(type="string", enum={"all", "selective"})
     * ),
     * @OA\Parameter(
     * name="stream_id",
     * in="query",
     * description="Filter notices by specific Stream ID",
     * @OA\Schema(type="integer")
     * ),
     * @OA\Parameter(
     * name="session_id",
     * in="query",
     * description="Filter notices by specific Session ID",
     * @OA\Schema(type="integer")
     * ),
     * @OA\Response(
     * response=200,
     * description="Successful operation",
     * @OA\JsonContent(
     * @OA\Property(property="data", type="array",
     * @OA\Items(
     * @OA\Property(property="id", type="integer", example=1),
     * @OA\Property(property="title", type="string", example="Exam Schedule"),
     * @OA\Property(property="notice_for", type="string", example="Undergraduate BCA (2024-2027)")
     * )
     * )
     * )
     * )
     * )
     */
    public function index(Request $request)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_notices', 'create_notices', 'update_notices', 'delete_notices']))) {
            return $this->forbidden('You do not have permission to view notices.');
        }

        $allowedStreamIds = $this->isGlobalNoticeManager($user)
            ? null
            : $this->getAssignedStreamIds($user);

        // Service handles the transformation to keep response consistent
        return $this->paginatedWithMap($this->noticeService->getNotices($request, $allowedStreamIds), 'passthrough', 'Notices fetched successfully');
    }

    /**
     * List streams/classes this user is permitted to target in notices.
     */
    public function targetStreams(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_notices', 'create_notices', 'update_notices']))) {
            return $this->forbidden('You do not have permission to access notice target classes.');
        }

        $institutionId = InstitutionContext::getActiveInstitutionId($user);
        $query = Stream::query()
            ->when($institutionId, fn($q) => $q->where('institution_id', $institutionId))
            ->where('status', 1)
            ->orderBy('name');

        if (!$this->isGlobalNoticeManager($user)) {
            $allowedStreamIds = $this->getAssignedStreamIds($user);
            if (empty($allowedStreamIds)) {
                return $this->success([], 'No assigned classes found.');
            }
            $query->whereIn('id', $allowedStreamIds);
        }

        return $this->success($query->get(['id', 'name', 'code', 'institution_id']));
    }

    /**
     * @OA\Post(
     * path="/notices",
     * summary="Create a new college notice",
     * description="Stores a notice. If target_type is 'selective', you must provide a list of stream and session combinations.",
     * tags={"Notices"},
     * @OA\RequestBody(
     * required=true,
     * @OA\JsonContent(
     * required={"title", "target_type", "is_published"},
     * @OA\Property(property="title", type="string", example="BCA Semester-I Internal Exam Notice"),
     * @OA\Property(property="description", type="string", example="The internal exams will be held in the last week of January."),
     * @OA\Property(property="target_type", type="string", enum={"all", "selective"}, example="selective"),
     * @OA\Property(property="is_published", type="boolean", example=true),
     * @OA\Property(property="scheduled_at", type="string", format="date-time", example="2026-01-20T10:00:00Z"),
     * @OA\Property(property="expired_at", type="string", format="date-time", example="2026-01-30T18:00:00Z"),
     * @OA\Property(
     * property="combos",
     * type="array",
     * description="Required only if target_type is selective. Send pairs of stream and session IDs.",
     * @OA\Items(
     * type="object",
     * required={"stream", "session_id"},
     * @OA\Property(property="stream", type="integer", example=1, description="ID of the specific Stream (e.g., BCA)"),
     * @OA\Property(property="session_id", type="integer", example=5, description="ID of the Academic Session (e.g., 2024-2027)")
     * ),
     * example={
     * {"stream": 1, "session_id": 10},
     * {"stream": 1, "session_id": 11},
     * {"stream": 3, "session_id": 10}
     * }
     * )
     * )
     * ),
     * @OA\Response(
     * response=201,
     * description="Notice created successfully",
     * @OA\JsonContent(
     * @OA\Property(property="success", type="boolean", example=true),
     * @OA\Property(property="message", type="string", example="Notice created successfully"),
     * @OA\Property(
     * property="data",
     * type="object",
     * @OA\Property(property="id", type="integer", example=15),
     * @OA\Property(property="title", type="string", example="BCA Semester-I Internal Exam Notice"),
     * @OA\Property(property="final_publish", type="boolean", example=true)
     * )
     * )
     * ),
     * @OA\Response(
     * response=422,
     * description="Validation Error - Check if combos are missing for selective target_type"
     * ),
     * @OA\Response(
     * response=500,
     * description="Internal Server Error"
     * )
     * )
     */
    public function store(Request $request)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAbility('create_notices'))) {
            return $this->forbidden('You do not have permission to create notices.');
        }

        $request->merge([
            'scheduled_at' => $request->filled('scheduled_at') ? $request->scheduled_at : null,
            'expired_at' => $request->filled('expired_at') ? $request->expired_at : null,
        ]);

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_type' => 'required|in:all,selective',
            'is_published' => 'required|boolean',
            'scheduled_at' => 'nullable|date',
            'expired_at' => 'nullable|date|after:scheduled_at',

            // Combinations: required for selective notices
            'combos' => 'exclude_unless:target_type,selective|array|min:1',
            'combos.*.stream_id' => 'required_with:combos|integer|exists:streams,id',
            'combos.*.session_id' => 'required_with:combos|integer|exists:academic_sessions,id',
        ]);

        if ($validator->fails()) {
            return $this->validationError($validator->errors());
        }

        $validated = $validator->validated();
        if ($denied = $this->authorizeNoticeScope($user, $validated['target_type'], $validated['combos'] ?? [])) {
            return $denied;
        }

        // Pass validated data to service
        $notice = $this->noticeService->createNotice($validated);
        if ($notice->is_published) {
            $users = $this->noticeService->getNotifiableUsersForNotice($notice);
            if ($users->isNotEmpty()) {
                $this->notifyRealtimeMany($users, new PublicNoticeNotification($notice));
            }
        }
        return $this->success($notice, 'Notice created successfully', 201);
    }

    public function edit(Request $request, $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_notices', 'update_notices']))) {
            return $this->forbidden('You do not have permission to view this notice.');
        }

        $data = $this->noticeService->getNoticeById($id);
        $notice = $data['notice'];

        if (!$this->isGlobalNoticeManager($user)) {
            $allowedStreamIds = $this->getAssignedStreamIds($user);
            $noticeStreamIds = $notice->targets->pluck('stream_id')->filter()->map(fn($s) => (int) $s)->all();
            if ($notice->target_type !== 'all' && empty(array_intersect($noticeStreamIds, $allowedStreamIds))) {
                return $this->forbidden('You do not have access to this notice.');
            }
        }

        return $this->success($data, 'Notice data fetched successfully');
    }

    /**
     * @OA\Put(
     * path="/notices/{id}",
     * summary="Update an existing college notice",
     * description="Updates the notice details and refreshes the target combinations. Note: If final_publish is true, the notice is locked and cannot be updated.",
     * tags={"Notices"},
     * @OA\Parameter(
     * name="id",
     * in="path",
     * description="ID of the notice to update",
     * required=true,
     * @OA\Schema(type="integer")
     * ),
     * @OA\RequestBody(
     * required=true,
     * @OA\JsonContent(
     * required={"title", "target_type"},
     * @OA\Property(property="title", type="string", example="Revised Exam Schedule 2026"),
     * @OA\Property(property="description", type="string", example="The dates for BCA and BBA exams have been shifted by one week."),
     * @OA\Property(property="target_type", type="string", enum={"all", "selective"}, example="selective"),
     * @OA\Property(property="scheduled_at", type="string", format="date-time", example="2026-02-01T09:00:00Z"),
     * @OA\Property(property="expired_at", type="string", format="date-time", example="2026-02-15T17:00:00Z"),
     * @OA\Property(
     * property="combos",
     * type="array",
     * description="The complete list of stream-session pairs. Existing pairs will be replaced by this list.",
     * @OA\Items(
     * type="object",
     * required={"stream_id", "session_id"},
     * @OA\Property(property="stream_id", type="integer", example=1),
     * @OA\Property(property="session_id", type="integer", example=5)
     * ),
     * example={
     * {"stream_id": 1, "session_id": 10},
     * {"stream_id": 2, "session_id": 10}
     * }
     * )
     * )
     * ),
     * @OA\Response(
     * response=200,
     * description="Notice updated successfully",
     * @OA\JsonContent(
     * @OA\Property(property="success", type="boolean", example=true),
     * @OA\Property(property="message", type="string", example="Notice updated successfully"),
     * @OA\Property(property="data", type="object")
     * )
     * ),
     * @OA\Response(
     * response=403,
     * description="Forbidden - Occurs if the notice is already marked as final_publish"
     * ),
     * @OA\Response(
     * response=422,
     * description="Validation Error - Invalid IDs or missing required fields"
     * ),
     * @OA\Response(
     * response=404,
     * description="Notice not found"
     * )
     * )
     */
    public function update(Request $request, string $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAbility('update_notices'))) {
            return $this->forbidden('You do not have permission to update notices.');
        }

        $request->merge([
            'scheduled_at' => $request->filled('scheduled_at') ? $request->scheduled_at : null,
            'expired_at' => $request->filled('expired_at') ? $request->expired_at : null,
        ]);

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_type' => 'required|in:all,selective',
            'scheduled_at' => 'nullable|date',
            'expired_at' => 'nullable|date|after:scheduled_at',
            'is_published' => 'required|boolean',
            // New validation for combinations in update
            'combos' => 'exclude_unless:target_type,selective|array|min:1',
            'combos.*.stream_id' => 'required_with:combos|integer|exists:streams,id',
            'combos.*.session_id' => 'required_with:combos|integer|exists:academic_sessions,id',
        ]);

        if ($validator->fails()) {
            return $this->validationError($validator->errors());
        }

        $existingNotice = Notice::with('targets')->findOrFail($id);
        if ($denied = $this->authorizeExistingNoticeModification($user, $existingNotice)) {
            return $denied;
        }

        $validated = $validator->validated();
        if ($denied = $this->authorizeNoticeScope($user, $validated['target_type'], $validated['combos'] ?? [])) {
            return $denied;
        }

        try {
            $notice = $this->noticeService->updateNotice($id, $validated);
            if ($notice->is_published) {
                $users = $this->noticeService->getNotifiableUsersForNotice($notice);
                if ($users->isNotEmpty()) {
                    $this->notifyRealtimeMany($users, new PublicNoticeNotification($notice));
                }
            }
            return $this->success($notice, 'Notice updated successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 403);
        }
    }

    /**
     * Remove the specified resource from storage.
     */

    /**
     * @OA\Delete(
     * path="/notices/{id}",
     * summary="Delete a notice",
     * description="Deletes the notice and its target mappings. Note: If final_publish is true, the notice cannot be deleted.",
     * tags={"Notices"},
     * @OA\Parameter(
     * name="id",
     * in="path",
     * description="ID of the notice to delete",
     * required=true,
     * @OA\Schema(type="integer")
     * ),
     * @OA\Response(
     * response=200,
     * description="Notice deleted successfully",
     * @OA\JsonContent(
     * @OA\Property(property="success", type="boolean", example=true),
     * @OA\Property(property="message", type="string", example="Notice deleted successfully")
     * )
     * ),
     * @OA\Response(response=403, description="Forbidden: Final published notice cannot be deleted"),
     * @OA\Response(response=404, description="Notice not found")
     * )
     */
    public function destroy(Request $request, string $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAbility('delete_notices'))) {
            return $this->forbidden('You do not have permission to delete notices.');
        }

        $existingNotice = Notice::with('targets')->findOrFail($id);
        if ($denied = $this->authorizeExistingNoticeModification($user, $existingNotice)) {
            return $denied;
        }

        try {
            $this->noticeService->deleteNotice($id);
            return $this->success(null, 'Notice deleted successfully');
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 403);
        }
    }


    /*
    toggle status
    */

    /**
     * @OA\Patch(
     * path="/notices/{id}/toggle-status",
     * summary="Toggle notice visibility (is_published)",
     * description="Switch notice between Published and Draft status.",
     * tags={"Notices"},
     * @OA\Parameter(
     * name="id",
     * in="path",
     * required=true,
     * @OA\Schema(type="integer")
     * ),
     * @OA\Response(
     * response=200, 
     * description="Status toggled successfully",
     * @OA\JsonContent(
     * @OA\Property(property="success", type="boolean", example=true),
     * @OA\Property(property="message", type="string", example="Notice published successfully")
     * )
     * )
     * )
     */

    public function toggleStatus(Request $request, string $id)
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAbility('update_notices'))) {
            return $this->forbidden('You do not have permission to publish or unpublish notices.');
        }

        $existingNotice = Notice::with('targets')->findOrFail($id);
        if ($denied = $this->authorizeExistingNoticeModification($user, $existingNotice)) {
            return $denied;
        }

        $notice = $this->noticeService->toggleIsPublished($id);
        if ($notice->is_published) {
            $users = $this->noticeService->getNotifiableUsersForNotice($notice);
            if ($users->isNotEmpty()) {
                $this->notifyRealtimeMany($users, new PublicNoticeNotification($notice));
            }
        }
        return $this->success($notice, 'Notice status toggled successfully');
    }

    private function isGlobalNoticeManager($user): bool
    {
        return $user->isSuperAdmin() || $user->hasAnyAbility([
            'view_all_notices',
            'view_all_lms_classes',
            'manage_all_lms_classes',
            'view_website',
            'update_website',
            'view_students',
        ]);
    }

    /**
     * Return unique stream IDs for all LMS classes assigned to this user.
     *
     * @return array<int>
     */
    private function getAssignedStreamIds($user): array
    {
        $institutionId = InstitutionContext::getActiveInstitutionId($user);
        $assignedClassIds = AcademicScopeService::getAssignedClassIds($user, $institutionId);
        if (empty($assignedClassIds)) {
            return [];
        }

        return LmsClass::query()
            ->whereIn('id', $assignedClassIds)
            ->whereNotNull('stream_id')
            ->pluck('stream_id')
            ->map(fn($id) => (int) $id)
            ->unique()
            ->values()
            ->all();
    }

    private function authorizeNoticeScope($user, string $targetType, array $combos): ?JsonResponse
    {
        if ($this->isGlobalNoticeManager($user)) {
            return null;
        }

        if ($targetType !== 'selective') {
            return $this->forbidden('You can only create notices for classes assigned to you.');
        }

        $allowedStreamIds = $this->getAssignedStreamIds($user);
        if (empty($allowedStreamIds)) {
            return $this->forbidden('No classes are assigned to your account.');
        }

        foreach ($combos as $combo) {
            $streamId = (int) ($combo['stream_id'] ?? 0);
            if (!in_array($streamId, $allowedStreamIds, true)) {
                return $this->forbidden('You can only target classes assigned to you.');
            }
        }

        return null;
    }

    private function authorizeExistingNoticeModification($user, Notice $notice): ?JsonResponse
    {
        if ($this->isGlobalNoticeManager($user)) {
            return null;
        }

        if ($notice->target_type === 'all') {
            return $this->forbidden('Only administrators can modify institution-wide notices.');
        }

        $allowedStreamIds = $this->getAssignedStreamIds($user);
        $noticeStreamIds = $notice->targets->pluck('stream_id')->filter()->map(fn($id) => (int) $id)->all();

        if (empty($noticeStreamIds) || !empty(array_diff($noticeStreamIds, $allowedStreamIds))) {
            return $this->forbidden('You can only modify notices targeting classes assigned to you.');
        }

        return null;
    }
}
