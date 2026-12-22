<?php

namespace App\Http\Controllers\Web;

use App\Enums\PublishStatus;
use App\Enums\StaffCategory;
use App\Models\ClassSubjectAllocation;
use App\Models\Institution;
use App\Models\News;
use App\Models\Session as AcademicSession;
use App\Models\StaffProfile;
use App\Models\Stream;
use App\Models\Subject;
use App\Models\Ticker;
use App\Models\Setting;
use App\Models\HomeSlider;
use App\Models\Gallery;
use App\Services\R2Service;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;
use App\Http\Controllers\Controller;

class WebsiteController extends Controller
{
    protected R2Service $r2;
    protected \App\Services\WebsiteBuilderService $builder;

    public function __construct(R2Service $r2, \App\Services\WebsiteBuilderService $builder)
    {
        $this->r2 = $r2;
        $this->builder = $builder;
    }

    /**
     * Home (welcome) page with CMS data as Inertia props.
     */
    public function index(Request $request): Response
    {
        $sliders = HomeSlider::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->orderBy('sort_order')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'title' => $s->title,
                'description' => $s->description,
                'image_url' => $this->getSignedUrl($s->image_url),
                'button_caption' => $s->button_caption,
                'button_url' => $s->button_url,
                'sort_order' => $s->sort_order,
            ]);

        $tickers = Ticker::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($t) => [
                'id' => $t->id,
                'content' => $t->content,
                'tags' => $t->tags ?? [],
            ]);

        $newsPreview = News::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(fn($n) => [
                'id' => $n->id,
                'title' => $n->title,
                'content' => $n->content,
                'news_for' => $n->news_for,
                'news_types' => $n->news_types ?? [],
                'created_at' => $n->created_at instanceof \DateTimeInterface
                    ? $n->created_at->format('c')
                    : $n->created_at,
            ]);

        // Upcoming events: News items with news_types containing "event" (or "Event")
        $upcomingEvents = News::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->where(function ($q) {
                $q->whereJsonContains('news_types', 'event')
                    ->orWhereJsonContains('news_types', 'Event');
            })
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(fn($n) => [
                'id' => $n->id,
                'title' => $n->title,
                'content' => $n->content,
                'news_for' => $n->news_for,
                'news_types' => $n->news_types ?? [],
                'created_at' => $n->created_at instanceof \DateTimeInterface
                    ? $n->created_at->format('c')
                    : $n->created_at,
                'event_date' => $n->event_date instanceof \DateTimeInterface
                    ? $n->event_date->format('Y-m-d')
                    : $n->event_date,
                'event_location' => $n->event_location,
            ]);

        $landingSettings = Setting::query()
            ->where('setting_group', 'landing_page')
            ->get()
            ->pluck('setting_value', 'setting_key')
            ->all();

        if (!empty($landingSettings['principal_photo'])) {
            $landingSettings['principal_photo'] = $this->getSignedUrl($landingSettings['principal_photo']);
        }

        // Process dynamic stats JSON if it exists
        $stats = [];
        if (isset($landingSettings['stats'])) {
            $stats = is_array($landingSettings['stats'])
                ? $landingSettings['stats']
                : json_decode($landingSettings['stats'], true);
        }

        $publishedGalleries = Gallery::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->with([
                'images' => fn($q) => $q
                    ->where(fn($mq) => $mq->where('media_type', 'image')->orWhereNull('media_type'))
                    ->orderBy('sort_order')
                    ->orderBy('id'),
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(12)
            ->get();

        $previewImages = [];
        $primaryGallery = null;
        foreach ($publishedGalleries as $gallery) {
            foreach ($gallery->images as $img) {
                if (empty($img->image_url)) {
                    continue;
                }
                $primaryGallery ??= $gallery;
                $previewImages[] = [
                    'id' => $img->id,
                    'image_url' => $this->getSignedUrl($img->image_url),
                    'caption' => $img->caption,
                    'media_type' => $img->media_type,
                    'gallery_title' => $gallery->title,
                ];
                if (count($previewImages) >= 6) {
                    break 2;
                }
            }
        }

        $galleryPreviewPayload = null;
        if ($primaryGallery && !empty($previewImages)) {
            $galleryPreviewPayload = [
                'id' => $primaryGallery->id,
                'title' => $primaryGallery->title,
                'description' => $primaryGallery->description,
                'images' => $previewImages,
            ];
        }

        // ── Website Builder Data ─────────────────────────────────
        // Theme is applied via data-theme attribute on <html> (set by Branding middleware).
        // Section order drives homepage section visibility and ordering.
        $sectionOrder = $this->builder->getSectionOrder('home');

        return Inertia::render('welcome', [
            'canRegister' => Features::enabled(Features::registration()),
            'sliders' => $sliders,
            'tickers' => $tickers,
            'newsPreview' => $newsPreview,
            'upcomingEvents' => $upcomingEvents,
            'landingSettings' => $landingSettings,
            'stats' => $stats,
            'galleryPreview' => $galleryPreviewPayload,
            'sectionOrder' => $sectionOrder,
        ]);
    }

    /**
     * Gallery page with all published galleries and images.
     */
    public function gallery(): Response
    {
        $galleries = Gallery::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->with(['images' => fn($q) => $q->orderBy('sort_order')])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($g) => [
                'id' => $g->id,
                'title' => $g->title,
                'description' => $g->description,
                'images' => $g->images->map(fn($img) => [
                    'id' => $img->id,
                    'image_url' => $this->getSignedUrl($img->image_url),
                    'caption' => $img->caption,
                    'media_type' => $img->media_type,
                    'sort_order' => $img->sort_order,
                ])->values()->all(),
            ])
            ->values()
            ->all();

        return Inertia::render('gallery/index', [
            'galleries' => $galleries,
        ]);
    }

    public function aboutUs(): Response
    {
        $aboutSettings = $this->getSettingsByGroup('about_us');
        $landingSettings = $this->getSettingsByGroup('landing_page');
        $generalSettings = $this->getSettingsByGroup('general');
        $collegeDetails = $this->getCollegeDetails();

        // College Logo
        if (!empty($generalSettings['college_logo'])) {
            $aboutSettings['college_logo'] = $this->getSignedUrl($generalSettings['college_logo']);
        }

        // Use landing_page principal settings as fallback if about_us overrides are empty
        if (empty($aboutSettings['about_principal_name']) && !empty($landingSettings['principal_name'])) {
            $aboutSettings['about_principal_name'] = $landingSettings['principal_name'];
        }
        if (empty($aboutSettings['about_principal_message']) && !empty($landingSettings['principal_message'])) {
            $aboutSettings['about_principal_message'] = $landingSettings['principal_message'];
        }
        if (empty($aboutSettings['about_principal_image']) && !empty($landingSettings['principal_photo'])) {
            $aboutSettings['about_principal_image'] = $this->getSignedUrl($landingSettings['principal_photo']);
        } elseif (!empty($aboutSettings['about_principal_image'])) {
            $aboutSettings['about_principal_image'] = $this->getSignedUrl($aboutSettings['about_principal_image']);
        }

        // History Image
        if (!empty($aboutSettings['about_history_image'])) {
            $aboutSettings['about_history_image'] = $this->getSignedUrl($aboutSettings['about_history_image']);
        }

        // University Logo
        if (!empty($aboutSettings['about_university_logo'])) {
            $aboutSettings['about_university_logo'] = $this->getSignedUrl($aboutSettings['about_university_logo']);
        }

        return Inertia::render('about-us', [
            'collegeDetails' => $collegeDetails,
            'aboutSettings' => $aboutSettings,
        ]);
    }

    /**
     * Get a signed URL for an R2 path.
     */
    private function getSignedUrl(?string $path): ?string
    {
        if (empty($path)) {
            return null;
        }

        // If it's already a full URL and not an R2 internal path that looks like a URL, return it
        if (filter_var($path, FILTER_VALIDATE_URL) && !str_contains($path, '.r2.dev') && !str_contains($path, '.r2.cloudflarestorage.com')) {
            return $path;
        }

        // If it's an R2 URL that was previously generated incorrectly, extract the path
        if (str_contains($path, '.r2.dev') || str_contains($path, '.r2.cloudflarestorage.com')) {
            $path = parse_url($path, PHP_URL_PATH);
            $path = ltrim($path, '/');
            // If the path starts with the bucket name, remove it (depends on how it was stored/generated)
            if (str_starts_with($path, 'collegemanagement/')) {
                $path = substr($path, strlen('collegemanagement/'));
            }
        }

        try {
            return $this->r2->viewUrl(rawurldecode($path)); // Decode before signing to ensure correct key
        } catch (\Exception $e) {
            \Log::error("Failed to generate signed URL for path: {$path}. Error: " . $e->getMessage());
            return $path;
        }
    }

    public function contact(): Response
    {
        $collegeDetails = $this->getCollegeDetails();

        return Inertia::render('contact', [
            'collegeDetails' => $collegeDetails,
        ]);
    }

    public function approval(): Response
    {
        $approvalsData = Setting::where('setting_key', 'approvals_data')->first();
        $approvalSections = $approvalsData ? json_decode($approvalsData->setting_value, true) : [];

        return Inertia::render('approval', [
            'approvalSections' => $approvalSections,
        ]);
    }

    public function academics(): Response
    {
        $collegeDetails = $this->getCollegeDetails();

        $currentSession = AcademicSession::query()
            ->where('is_current', true)
            ->orderByDesc('id')
            ->first()
            ?? AcademicSession::query()
                ->where('status', 1)
                ->orderByDesc('id')
                ->first();

        // Active classes / streams & subjects for Courses + Syllabus fallback when CMS settings are empty
        $activeStreams = Stream::query()
            ->where('status', 1)
            ->with(['mainStream', 'department'])
            ->orderBy('id')
            ->get();

        $activeSubjects = Subject::query()
            ->where('status', 1)
            ->orderBy('name')
            ->get();

        $subjectsByStream = $activeSubjects->groupBy('stream_id');

        // Also include subjects mapped via ClassSubjectAllocation when not directly attached by stream_id
        $allocations = ClassSubjectAllocation::query()
            ->with('subject')
            ->get()
            ->groupBy('stream_id');

        $dynamicCourses = $activeStreams->map(function (Stream $stream) use ($subjectsByStream, $allocations, $currentSession) {
            $directSubjects = $subjectsByStream->get($stream->id, collect())->pluck('name');
            $allocatedSubjects = $allocations->get($stream->id, collect())
                ->map(fn ($alloc) => $alloc->subject?->name)
                ->filter();

            $subjectNames = $directSubjects
                ->merge($allocatedSubjects)
                ->filter()
                ->unique()
                ->values()
                ->all();

            return [
                'degree' => $stream->code ?: strtoupper(substr(preg_replace('/\s+/', '', $stream->name), 0, 4)),
                'name' => $stream->name,
                'duration' => $currentSession?->name ?: ($stream->duration_years ? "{$stream->duration_years} Year(s)" : 'Academic Session'),
                'streams' => $subjectNames,
                'eligibility' => $stream->mainStream?->name
                    ? "{$stream->mainStream->name} Wing"
                    : ($stream->department?->name ?: 'As per Admission Guidelines'),
            ];
        })->values()->all();

        $dynamicSyllabus = $activeStreams->map(function (Stream $stream) use ($subjectsByStream, $allocations) {
            $directSubjects = $subjectsByStream->get($stream->id, collect())->pluck('name');
            $allocatedSubjects = $allocations->get($stream->id, collect())
                ->map(fn ($alloc) => $alloc->subject?->name)
                ->filter();

            $subjectNames = $directSubjects
                ->merge($allocatedSubjects)
                ->filter()
                ->unique()
                ->values()
                ->all();

            if (empty($subjectNames)) {
                return null;
            }

            return [
                'name' => $stream->name,
                'code' => $stream->code,
                'subjects' => $subjectNames,
            ];
        })->filter()->values()->all();

        // Fallback if institution stores subjects without stream mapping
        if (empty($dynamicSyllabus) && $activeSubjects->isNotEmpty()) {
            $dynamicSyllabus = [[
                'name' => 'Core Curriculum Subjects',
                'code' => 'ALL',
                'subjects' => $activeSubjects->pluck('name')->unique()->values()->all(),
            ]];
        }

        // Real Staff Directory (Teaching & Non-Teaching)
        $staffProfiles = StaffProfile::query()
            ->with('user:id,name')
            ->where('status', 1)
            ->orderBy('id')
            ->get();

        $mapStaff = fn (StaffProfile $staff) => [
            'name' => $staff->user?->name ?: 'Faculty Member',
            'designation' => $staff->designation ?: ((int) $staff->category === StaffCategory::NON_TEACHING->value ? 'Support Staff' : 'Teacher'),
            'department' => (int) $staff->category === StaffCategory::NON_TEACHING->value ? 'Administration & Support' : 'Teaching Faculty',
            'qualification' => trim(collect([$staff->qualification, $staff->professional_qualification])->filter()->implode(', ')),
            'photo_url' => $this->getSignedUrl($staff->photo_url),
        ];

        $dynamicTeachingStaff = $staffProfiles
            ->filter(fn (StaffProfile $s) => (int) $s->category !== StaffCategory::NON_TEACHING->value)
            ->map($mapStaff)
            ->values()
            ->all();

        $dynamicNonTeachingStaff = $staffProfiles
            ->filter(fn (StaffProfile $s) => (int) $s->category === StaffCategory::NON_TEACHING->value)
            ->map($mapStaff)
            ->values()
            ->all();

        // Real Calendar Events from published News with event_start_at
        $eventNews = News::query()
            ->where('status', PublishStatus::PUBLISHED)
            ->where(function ($q) {
                $q->whereNotNull('event_start_at')
                    ->orWhereJsonContains('news_types', 'event')
                    ->orWhereJsonContains('news_types', 'Event');
            })
            ->orderByRaw('COALESCE(event_start_at, created_at) ASC')
            ->limit(24)
            ->get();

        $dynamicEvents = $eventNews
            ->groupBy(function (News $item) {
                $rawDate = $item->event_start_at ?? $item->created_at;
                if (empty($rawDate)) {
                    return 'Upcoming';
                }
                $date = $rawDate instanceof \DateTimeInterface
                    ? $rawDate
                    : \Carbon\Carbon::parse($rawDate);

                return $date->format('F Y');
            })
            ->map(fn ($items, $month) => [
                'month' => $month,
                'events' => $items->pluck('title')->values()->all(),
            ])
            ->values()
            ->all();

        $cmsAdmissionSteps = json_decode($this->getSettingValue('academics_admission', 'admission_steps'), true);
        $cmsAdmissionDates = json_decode($this->getSettingValue('academics_admission', 'admission_dates'), true);
        $cmsAdmissionDownloads = json_decode($this->getSettingValue('academics_admission', 'admission_downloads'), true);
        $cmsEvents = json_decode($this->getSettingValue('academics_calendar', 'academic_events'), true);
        $cmsTeachingStaff = json_decode($this->getSettingValue('academics_staff', 'teaching_staff'), true);
        $cmsNonTeachingStaff = json_decode($this->getSettingValue('academics_staff', 'non_teaching_staff'), true);
        $cmsDisciplinaryRules = json_decode($this->getSettingValue('academics_policies', 'disciplinary_rules'), true);
        $cmsAntiRagging = json_decode($this->getSettingValue('academics_policies', 'anti_ragging_policies'), true);
        $cmsHelpline = $this->getSettingValue('academics_policies', 'anti_ragging_helpline');
        $cmsAttendance = json_decode($this->getSettingValue('academics_policies', 'attendance_policies'), true);
        $cmsSyllabus = json_decode($this->getSettingValue('academics_syllabus', 'syllabus_departments'), true);
        $cmsCourses = json_decode($this->getSettingValue('academics_courses', 'courses_list'), true);

        $academicsSettings = [
            'current_session' => $currentSession?->name,
            'admission_steps' => !empty($cmsAdmissionSteps) ? $cmsAdmissionSteps : null,
            'admission_dates' => !empty($cmsAdmissionDates) ? $cmsAdmissionDates : null,
            'admission_downloads' => !empty($cmsAdmissionDownloads) ? $cmsAdmissionDownloads : null,
            'academic_events' => !empty($cmsEvents) ? $cmsEvents : $dynamicEvents,
            'teaching_staff' => !empty($cmsTeachingStaff) ? $cmsTeachingStaff : $dynamicTeachingStaff,
            'non_teaching_staff' => !empty($cmsNonTeachingStaff) ? $cmsNonTeachingStaff : $dynamicNonTeachingStaff,
            'disciplinary_rules' => !empty($cmsDisciplinaryRules) ? $cmsDisciplinaryRules : null,
            'anti_ragging_policies' => !empty($cmsAntiRagging) ? $cmsAntiRagging : null,
            'anti_ragging_helpline' => $cmsHelpline,
            'attendance_policies' => !empty($cmsAttendance) ? $cmsAttendance : null,
            'syllabus_departments' => !empty($cmsSyllabus) ? $cmsSyllabus : $dynamicSyllabus,
            'courses_list' => !empty($cmsCourses) ? $cmsCourses : $dynamicCourses,
        ];

        return Inertia::render('academics/index', [
            'collegeDetails' => $collegeDetails,
            'academicsSettings' => $academicsSettings,
        ]);
    }

    public function departments(): Response
    {
        $departmentCategories = json_decode($this->getSettingValue('departments_page', 'department_categories'), true) ?: [];
        $departments = json_decode($this->getSettingValue('departments_page', 'departments_list'), true) ?: [];

        return Inertia::render('departments/index', [
            'departmentCategories' => $departmentCategories,
            'departments' => $departments,
        ]);
    }

    public function facilities(): Response
    {
        $facilitiesJson = $this->getSettingValue('facilities_page', 'facilities_list');
        $facilities = json_decode($facilitiesJson, true) ?: [];

        return Inertia::render('facilities/index', [
            'facilities' => $facilities,
        ]);
    }

    public function trainingPlacement(): Response
    {
        $placementSettings = $this->getSettingsByGroup('placement');

        // Parse JSON fields
        $stats = isset($placementSettings['placement_stats'])
            ? json_decode($placementSettings['placement_stats'], true)
            : [];
        $services = isset($placementSettings['placement_services'])
            ? json_decode($placementSettings['placement_services'], true)
            : [];
        $officer = isset($placementSettings['placement_officer'])
            ? json_decode($placementSettings['placement_officer'], true)
            : [];
        $about = isset($placementSettings['placement_about'])
            ? json_decode($placementSettings['placement_about'], true)
            : [];

        return Inertia::render('training-placement/index', [
            'placementAbout' => $about,
            'placementStats' => $stats,
            'placementServices' => $services,
            'placementOfficer' => $officer,
        ]);
    }

    public function apply(): Response
    {
        $collegeDetails = $this->getCollegeDetails();
        $generalSettings = $this->getSettingsByGroup('general');

        return Inertia::render('apply', [
            'collegeDetails' => $collegeDetails,
            'generalSettings' => $generalSettings,
        ]);
    }

    public function feePayment(): Response
    {
        return Inertia::render('public-fee-payment');
    }

    public function sitemap(): Response
    {
        return Inertia::render('sitemap');
    }

    /**
     * Helper: Get settings by group as key-value array.
     */
    private function getSettingsByGroup(string $group): array
    {
        return Setting::where('setting_group', $group)
            ->get()
            ->pluck('setting_value', 'setting_key')
            ->all();
    }

    /**
     * Helper: Get single setting value.
     */
    private function getSettingValue(string $group, string $key): ?string
    {
        return Setting::where('setting_group', $group)
            ->where('setting_key', $key)
            ->value('setting_value');
    }

    /**
     * Helper: Get college details.
     * Primary source: institutions table. Extra fields: settings table.
     */
    private function getCollegeDetails(): array
    {
        $collegeId = config('ems.default_institution_id');
        $college = Institution::find($collegeId);

        // Extra fields only in settings
        $general = $this->getSettingsByGroup('general');
        $social = $this->getSettingsByGroup('social');

        return [
            'name' => $college?->name ?? config('app.name'),
            'code' => $college?->code ?? '',
            'address' => $college?->address ?? '',
            'city' => $college?->city ?? '',
            'state' => $college?->state ?? '',
            'pincode' => $college?->pincode ?? '',
            'phone' => $college?->phone ?? '',
            'email' => $college?->email ?? '',
            'website' => $college?->website ?? '',
            'logo_url' => $college?->logo_url ?? $general['college_logo'] ?? null,
            'short_name' => $general['college_short_name'] ?? '',
            'motto' => $general['college_motto'] ?? '',
            'established' => $general['established_year'] ?? '',
            'affiliation' => $general['college_affiliation'] ?? '',
            'affiliation_no' => $college?->affiliation_no ?? $general['affiliation_no'] ?? '',
            'trust_name' => $college?->trust_name ?? $general['trust_name'] ?? '',
            'contact' => [
                'phone' => $college?->phone ?? '',
                'email' => $college?->email ?? '',
                'address' => $college?->address ?? '',
            ],
            'social' => [
                'facebook' => $social['facebook_url'] ?? '#',
                'twitter' => $social['twitter_url'] ?? '#',
                'youtube' => $social['youtube_url'] ?? '#',
                'whatsapp' => $social['whatsapp_number'] ?? '',
            ],
        ];
    }
}

