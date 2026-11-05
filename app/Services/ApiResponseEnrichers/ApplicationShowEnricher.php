<?php

namespace App\Services\ApiResponseEnrichers;

use App\Models\AdmissionApplication;
use App\Models\MainStream;

/**
 * Enricher for application_show map: adds main_stream_name and branch_stream_name
 * so they are available for key filtering without hardcoding in a Resource.
 */
class ApplicationShowEnricher implements ResponseMapEnricherContract
{
    /**
     * @param  AdmissionApplication  $source
     * @return array{main_stream_name: string|null, branch_stream_name: string|null}
     */
    public function enrich(object $source): array
    {
        if (! $source instanceof AdmissionApplication) {
            return [
                'main_stream_name' => null,
                'branch_stream_name' => null,
                'section_name' => null,
            ];
        }

        $mainStreamName = $source->main_stream_name
            ?? $source->admissionHead?->mainStream?->name
            ?? $source->admissionHead?->stream?->mainStream?->name
            ?? null;

        if ($mainStreamName === null && $source->admissionHead?->main_stream_id) {
            $mainStreamName = MainStream::withoutGlobalScopes()->find($source->admissionHead->main_stream_id)?->name;
        }

        $branchStreamName = $source->class_name
            ?? $source->admissionHead?->stream?->name
            ?? $source->lmsClass?->name
            ?? null;

        $sectionName = $source->section_name
            ?? $source->lmsSection?->name
            ?? null;

        $vDocs = \App\Models\AdmissionVerificationData::where('admission_application_id', $source->id)
            ->where('field_type', 'file')
            ->get();

        $docs = [];
        foreach ($vDocs as $vd) {
            if (!empty($vd->file_url)) {
                $docs[] = [
                    'doc_type' => $vd->field_key,
                    'path' => $vd->file_url,
                    'file_url' => $vd->file_url,
                    'field_key' => $vd->field_key,
                ];
            }
        }

        if (!empty($source->photo_url) && !collect($docs)->contains('doc_type', 'photo')) {
            $docs[] = [
                'doc_type' => 'photo',
                'path' => $source->photo_url,
                'file_url' => $source->photo_url,
                'field_key' => 'photo',
            ];
        }

        return [
            'main_stream_name' => $mainStreamName,
            'branch_stream_name' => $branchStreamName,
            'section_name' => $sectionName,
            'documents' => $docs,
        ];
    }
}
