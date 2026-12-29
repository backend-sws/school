<?php

namespace App\Http\Controllers\Api\V1\DoubtForum;

use App\Http\Controllers\Controller;
use App\Models\DoubtReply;
use App\Models\DoubtThread;
use App\Support\InstitutionContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoubtForumController extends Controller
{
    private function getInstitutionId(Request $request): int
    {
        return (int) (InstitutionContext::getActiveInstitutionId($request->user()) ?? config('ems.default_institution_id'));
    }

    public function index(Request $request): JsonResponse
    {
        $institutionId = $this->getInstitutionId($request);

        $query = DoubtThread::forInstitution($institutionId)
            ->with('user:id,name,email')
            ->withCount('replies');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($classId = $request->query('lms_class_id')) {
            $query->where('lms_class_id', $classId);
        }
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('body', 'like', "%{$search}%");
            });
        }

        $threads = $query->orderByDesc('is_pinned')
            ->orderByDesc('created_at')
            ->paginate($request->input('per_page', 20));

        return response()->json($threads);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string|max:10000',
            'lms_class_id' => 'nullable|integer|exists:lms_classes,id',
            'class_subject_allocation_id' => 'nullable|integer|exists:class_subject_allocations,id',
            'tags' => 'nullable|string|max:500',
        ]);

        $thread = DoubtThread::create([
            'institution_id' => $this->getInstitutionId($request),
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json(['data' => $thread->load('user:id,name,email')], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->with(['user:id,name,email', 'replies.user:id,name,email', 'lmsClass', 'classSubjectAllocation'])
            ->findOrFail($id);

        return response()->json(['data' => $thread]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($id);

        $user = $request->user();
        if ((int) $thread->user_id !== (int) $user->id && !$user->isSuperAdmin() && !$user->hasAbility('resolve_doubts')) {
            return response()->json(['message' => 'You do not have permission to edit this doubt thread.'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'body' => 'sometimes|string|max:10000',
            'tags' => 'nullable|string|max:500',
        ]);

        $thread->update($validated);

        return response()->json(['data' => $thread]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($id);

        $user = $request->user();
        if ((int) $thread->user_id !== (int) $user->id && !$user->isSuperAdmin() && !$user->hasAbility('delete_doubts')) {
            return response()->json(['message' => 'You do not have permission to delete this doubt thread.'], 403);
        }

        $thread->replies()->delete();
        $thread->delete();

        return response()->json(['message' => 'Doubt thread deleted.']);
    }

    // ── Reply Operations ───────────────────────────────────────────

    public function storeReply(Request $request, int $threadId): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($threadId);

        $validated = $request->validate([
            'body' => 'required|string|max:10000',
        ]);

        $reply = DoubtReply::create([
            'doubt_thread_id' => $thread->id,
            'user_id' => $request->user()->id,
            'body' => $validated['body'],
        ]);

        $thread->increment('reply_count');

        if ($thread->status === 'open') {
            $thread->update(['status' => 'answered']);
        }

        return response()->json(['data' => $reply->load('user:id,name,email')], 201);
    }

    public function acceptReply(Request $request, int $threadId, int $replyId): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($threadId);

        $user = $request->user();
        if ((int) $thread->user_id !== (int) $user->id && !$user->isSuperAdmin() && !$user->hasAbility('resolve_doubts')) {
            return response()->json(['message' => 'Only the thread author or faculty can accept a reply.'], 403);
        }

        $reply = DoubtReply::where('doubt_thread_id', $threadId)->findOrFail($replyId);
        $reply->markAccepted();

        return response()->json(['data' => $reply]);
    }

    public function resolveThread(Request $request, int $id): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($id);

        $user = $request->user();
        if ((int) $thread->user_id !== (int) $user->id && !$user->isSuperAdmin() && !$user->hasAbility('resolve_doubts')) {
            return response()->json(['message' => 'Only the thread author or faculty can resolve this thread.'], 403);
        }

        $thread->markResolved();

        return response()->json(['data' => $thread]);
    }

    public function upvoteThread(Request $request, int $id): JsonResponse
    {
        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($id);

        $thread->increment('upvotes');

        return response()->json(['data' => $thread->fresh()]);
    }

    public function upvoteReply(Request $request, int $threadId, int $replyId): JsonResponse
    {
        DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($threadId);

        $reply = DoubtReply::where('doubt_thread_id', $threadId)->findOrFail($replyId);
        $reply->increment('upvotes');

        return response()->json(['data' => $reply->fresh()]);
    }

    public function togglePin(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['resolve_doubts', 'reply_doubts'])) {
            return response()->json(['message' => 'Only faculty or admins can pin doubt threads.'], 403);
        }

        $thread = DoubtThread::forInstitution($this->getInstitutionId($request))
            ->findOrFail($id);

        $thread->update(['is_pinned' => !$thread->is_pinned]);

        return response()->json(['data' => $thread]);
    }
}
