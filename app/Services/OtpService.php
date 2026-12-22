<?php

namespace App\Services;

use App\Services\NotificationTemplateRenderer;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * OTP Service — unified through SmsService.
 *
 * Sends OTP via SmsService so every OTP appears in sms_logs
 * for the communications dashboard. Falls back to 2Factor API
 * if SmsService is unavailable.
 */
class OtpService
{
    public function __construct(
        protected SmsService $smsService
    ) {}

    /**
     * Send OTP using SmsService (logged + tracked) with 2Factor API fallback.
     *
     * @param string $mobile
     * @param string $otp
     * @param int|null $institutionId
     * @param string $templateKey (e.g. 'AUTH_OTP_VERIFICATION', 'ADMISSION_TRACKING_OTP')
     * @return bool
     */
    public function sendOtp(
        string $mobile,
        string $otp,
        ?int $institutionId = null,
        string $templateKey = 'AUTH_OTP_VERIFICATION'
    ): bool {
        $institutionId = $institutionId ?? config('ems.default_institution_id');
        if ($institutionId !== null) {
            $institutionId = (int) $institutionId;
        }

        // Try unified SMS factory first
        try {
            $result = NotificationTemplateRenderer::render($templateKey, 'sms', [
                'otp'   => $otp,
                '#var#' => $otp, // User's template literally has {#var#} in DB
            ]);

            $dltTemplateId = $result['provider_template_id'] ?? null;

            // If admission OTP template is requested, check if env variable has the DLT ID
            if ($templateKey === 'ADMISSION_TRACKING_OTP') {
                if (empty($dltTemplateId)) {
                    $dltTemplateId = config('services.sms.dlt_admission_otp_template_id') ?: '1777179541421062116';
                }
                if (empty($result['message'])) {
                    $result['message'] = "Your admission tracking OTP for Pradyuman DreamNest School is {$otp}. Valid for 10 min. - PRADYUMAN";
                }
            }

            // If the specific template has no approved DLT ID yet, gracefully fall back to AUTH_OTP_VERIFICATION
            if (empty($dltTemplateId) && $templateKey !== 'AUTH_OTP_VERIFICATION') {
                Log::info("[OTP] Template {$templateKey} has no DLT ID yet; falling back to AUTH_OTP_VERIFICATION");
                $result = NotificationTemplateRenderer::render('AUTH_OTP_VERIFICATION', 'sms', [
                    'otp'   => $otp,
                    '#var#' => $otp,
                ]);
                $dltTemplateId = $result['provider_template_id'] ?? null;
            }

            // Guard: skip if OTP template isn't configured in DB or has no DLT ID
            if (empty($result['message']) || empty($dltTemplateId)) {
                Log::warning('[OTP] OTP SMS template not found or missing DLT ID, falling back to 2Factor');
                return $this->sendVia2Factor($mobile, $otp);
            }

            $senderId = ($templateKey === 'ADMISSION_TRACKING_OTP')
                ? (config('services.sms.admission_otp_sender_id') ?: 'PECPDS')
                : null;

            $this->smsService->sendSync(
                $institutionId,
                null, // system-sent (no user)
                $mobile,
                $result['message'],
                null,  // recipientName
                null,  // recipientUserId
                'otp', // category
                $dltTemplateId, // DLT template ID
                $senderId
            );

            return true;
        } catch (\Throwable $e) {
            Log::warning('[OTP] Adcruxmedia SmsService failed, falling back to 2Factor', [
                'mobile' => $mobile,
                'error'  => $e->getMessage(),
            ]);
        }

        // Fallback: direct 2Factor API
        return $this->sendVia2Factor($mobile, $otp);
    }

    /**
     * Dedicated helper for admission tracking OTP.
     */
    public function sendAdmissionTrackOtp(string $mobile, string $otp, ?int $institutionId = null): bool
    {
        return $this->sendOtp($mobile, $otp, $institutionId, 'ADMISSION_TRACKING_OTP');
    }

    /**
     * Legacy 2Factor API call (fallback).
     */
    protected function sendVia2Factor(string $mobile, string $otp): bool
    {
        $apiKey = config('services.2factor.api_key');

        if (!$apiKey) {
            Log::error('[OTP] No 2Factor API key configured');
            return false;
        }

        $url = "https://2factor.in/API/V1/{$apiKey}/SMS/{$mobile}/{$otp}/OTP";

        try {
            $response = Http::get($url);
            return $response->successful();
        } catch (\Throwable $e) {
            Log::error('[OTP] 2Factor API failed', ['error' => $e->getMessage()]);
            return false;
        }
    }
}
