<?php

namespace App\Http\Controllers\Api\V1\Staff;

use App\Http\Controllers\Api\V1\BaseController;
use App\Services\StaffService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StaffController extends BaseController
{
    public function __construct(
        protected StaffService $staffService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $paginator = $this->staffService->listStaff($request);
        return $this->paginatedWithMap($paginator, 'passthrough');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(array_merge([
            'name' => 'required|string|max:150',
            'email' => 'required|email|unique:users,email',
            'role_id' => 'required|exists:roles,id',
            'category' => 'required|integer',
            'send_invitation' => 'nullable|boolean',
        ], $this->sharedValidationRules()));

        $staff = $this->staffService->createStaff($validated);
        return $this->created($staff, 'Staff created successfully');
    }

    public function show(int $staff): JsonResponse
    {
        $user = $this->staffService->show($staff);
        return $this->successWithMap($user, 'passthrough');
    }

    public function update(Request $request, int $staff): JsonResponse
    {
        $validated = $request->validate(array_merge([
            'name' => 'sometimes|string|max:150',
            'role_id' => 'sometimes|nullable|exists:roles,id',
            'category' => 'sometimes|nullable|integer',
        ], $this->sharedValidationRules()));

        $user = $this->staffService->update($staff, $validated);
        return $this->successWithMap($user, 'passthrough', 'Staff updated successfully');
    }

    public function resendInvitation(int $staff): JsonResponse
    {
        $user = $this->staffService->resendInvitation($staff);
        return $this->success($user, 'Invitation email resent successfully');
    }

    public function destroy(int $staff): JsonResponse
    {
        $this->staffService->delete($staff);
        return $this->success(null, 'Staff deleted successfully');
    }

    /**
     * Shared validation rules for create & update staff payloads.
     */
    private function sharedValidationRules(): array
    {
        return [
            'password' => 'nullable|string|min:6',
            'mobile' => 'nullable|string|max:20',
            'alternate_mobile' => 'nullable|string|max:20',
            'photo_url' => 'nullable|string|max:500',
            'status' => 'nullable|integer|in:0,1,2',
            'department_ids' => 'nullable|array',
            'department_ids.*' => 'integer|exists:departments,id',
            'subject_ids' => 'nullable|array',
            'subject_ids.*' => 'integer|exists:subjects,id',

            // Employment & UDISE Details
            'employee_id' => 'nullable|string|max:50',
            'designation' => 'nullable|string|max:100',
            'joining_date' => 'nullable|date',
            'leaving_date' => 'nullable|date',
            'leaving_reason' => 'nullable|string|max:255',
            'appointment_type' => 'nullable|string|max:30',
            'qualification' => 'nullable|string|max:200',
            'professional_qualification' => 'nullable|string|max:100',
            'trained_status' => 'nullable|boolean',
            'experience_years' => 'nullable|numeric|min:0|max:80',
            'previous_organization' => 'nullable|string|max:200',
            'bio' => 'nullable|string|max:2000',

            // Personal & Identity
            'father_spouse_name' => 'nullable|string|max:150',
            'gender' => 'nullable|string|max:20',
            'dob' => 'nullable|date',
            'blood_group' => 'nullable|string|max:15',
            'marital_status' => 'nullable|string|max:30',
            'aadhaar_no' => 'nullable|string|max:12',
            'pan_no' => 'nullable|string|max:20',

            // Address & Emergency Contact
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:12',
            'emergency_contact_name' => 'nullable|string|max:150',
            'emergency_contact_relation' => 'nullable|string|max:50',
            'emergency_contact_phone' => 'nullable|string|max:20',

            // Bank Details
            'bank_name' => 'nullable|string|max:150',
            'bank_account_no' => 'nullable|string|max:50',
            'bank_ifsc' => 'nullable|string|max:20',

            // Uploaded Staff Documents
            'documents' => 'nullable|array',
            'documents.*.doc_type' => 'required|string|max:100',
            'documents.*.doc_title' => 'nullable|string|max:150',
            'documents.*.file_url' => 'required|string|max:500',
            'documents.*.remarks' => 'nullable|string|max:255',
        ];
    }
}
