import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
export const status = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: status.url(options),
    method: 'get',
})

status.definition = {
    methods: ["get","head"],
    url: '/api/v1/staff/self-attendance/status',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
status.url = (options?: RouteQueryOptions) => {
    return status.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
status.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: status.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
status.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: status.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
    const statusForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: status.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
        statusForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: status.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::status
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:69
 * @route '/api/v1/staff/self-attendance/status'
 */
        statusForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: status.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    status.form = statusForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
export const history = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})

history.definition = {
    methods: ["get","head"],
    url: '/api/v1/staff/self-attendance/history',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
history.url = (options?: RouteQueryOptions) => {
    return history.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
history.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
history.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: history.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
    const historyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: history.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
        historyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: history.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::history
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:138
 * @route '/api/v1/staff/self-attendance/history'
 */
        historyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: history.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    history.form = historyForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkIn
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:193
 * @route '/api/v1/staff/self-attendance/check-in'
 */
export const checkIn = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkIn.url(options),
    method: 'post',
})

checkIn.definition = {
    methods: ["post"],
    url: '/api/v1/staff/self-attendance/check-in',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkIn
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:193
 * @route '/api/v1/staff/self-attendance/check-in'
 */
checkIn.url = (options?: RouteQueryOptions) => {
    return checkIn.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkIn
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:193
 * @route '/api/v1/staff/self-attendance/check-in'
 */
checkIn.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkIn.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkIn
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:193
 * @route '/api/v1/staff/self-attendance/check-in'
 */
    const checkInForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: checkIn.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkIn
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:193
 * @route '/api/v1/staff/self-attendance/check-in'
 */
        checkInForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: checkIn.url(options),
            method: 'post',
        })
    
    checkIn.form = checkInForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkOut
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:326
 * @route '/api/v1/staff/self-attendance/check-out'
 */
export const checkOut = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkOut.url(options),
    method: 'post',
})

checkOut.definition = {
    methods: ["post"],
    url: '/api/v1/staff/self-attendance/check-out',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkOut
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:326
 * @route '/api/v1/staff/self-attendance/check-out'
 */
checkOut.url = (options?: RouteQueryOptions) => {
    return checkOut.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkOut
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:326
 * @route '/api/v1/staff/self-attendance/check-out'
 */
checkOut.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkOut.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkOut
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:326
 * @route '/api/v1/staff/self-attendance/check-out'
 */
    const checkOutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: checkOut.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffSelfAttendanceController::checkOut
 * @see app/Http/Controllers/Api/V1/HR/StaffSelfAttendanceController.php:326
 * @route '/api/v1/staff/self-attendance/check-out'
 */
        checkOutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: checkOut.url(options),
            method: 'post',
        })
    
    checkOut.form = checkOutForm
const StaffSelfAttendanceController = { status, history, checkIn, checkOut }

export default StaffSelfAttendanceController