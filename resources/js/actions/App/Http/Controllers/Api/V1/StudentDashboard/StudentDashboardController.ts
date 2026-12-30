import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
export const myApplications = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myApplications.url(options),
    method: 'get',
})

myApplications.definition = {
    methods: ["get","head"],
    url: '/api/v1/student/applications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
myApplications.url = (options?: RouteQueryOptions) => {
    return myApplications.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
myApplications.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myApplications.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
myApplications.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: myApplications.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
    const myApplicationsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: myApplications.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
        myApplicationsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: myApplications.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::myApplications
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:53
 * @route '/api/v1/student/applications'
 */
        myApplicationsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: myApplications.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    myApplications.form = myApplicationsForm
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
export const academicsSummary = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academicsSummary.url(options),
    method: 'get',
})

academicsSummary.definition = {
    methods: ["get","head"],
    url: '/api/v1/student/academics-summary',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
academicsSummary.url = (options?: RouteQueryOptions) => {
    return academicsSummary.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
academicsSummary.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academicsSummary.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
academicsSummary.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: academicsSummary.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
    const academicsSummaryForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: academicsSummary.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
        academicsSummaryForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: academicsSummary.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentDashboardController::academicsSummary
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentDashboardController.php:123
 * @route '/api/v1/student/academics-summary'
 */
        academicsSummaryForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: academicsSummary.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    academicsSummary.form = academicsSummaryForm
const StudentDashboardController = { myApplications, academicsSummary }

export default StudentDashboardController