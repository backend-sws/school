import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
export const hsME4Z5AelG2Nx67 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: hsME4Z5AelG2Nx67.url(options),
    method: 'get',
})

hsME4Z5AelG2Nx67.definition = {
    methods: ["get","head"],
    url: '/api/v1/hr/staff-attendance/ledger',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
hsME4Z5AelG2Nx67.url = (options?: RouteQueryOptions) => {
    return hsME4Z5AelG2Nx67.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
hsME4Z5AelG2Nx67.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: hsME4Z5AelG2Nx67.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
hsME4Z5AelG2Nx67.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: hsME4Z5AelG2Nx67.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
    const hsME4Z5AelG2Nx67Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: hsME4Z5AelG2Nx67.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
        hsME4Z5AelG2Nx67Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: hsME4Z5AelG2Nx67.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::hsME4Z5AelG2Nx67
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:300
 * @route '/api/v1/hr/staff-attendance/ledger'
 */
        hsME4Z5AelG2Nx67Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: hsME4Z5AelG2Nx67.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    hsME4Z5AelG2Nx67.form = hsME4Z5AelG2Nx67Form
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
export const ovmi1DCC79mbyscf = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ovmi1DCC79mbyscf.url(options),
    method: 'get',
})

ovmi1DCC79mbyscf.definition = {
    methods: ["get","head"],
    url: '/api/v1/hr/staff-attendance/export',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
ovmi1DCC79mbyscf.url = (options?: RouteQueryOptions) => {
    return ovmi1DCC79mbyscf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
ovmi1DCC79mbyscf.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ovmi1DCC79mbyscf.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
ovmi1DCC79mbyscf.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ovmi1DCC79mbyscf.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
    const ovmi1DCC79mbyscfForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: ovmi1DCC79mbyscf.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
        ovmi1DCC79mbyscfForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ovmi1DCC79mbyscf.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ovmi1DCC79mbyscf
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:310
 * @route '/api/v1/hr/staff-attendance/export'
 */
        ovmi1DCC79mbyscfForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ovmi1DCC79mbyscf.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    ovmi1DCC79mbyscf.form = ovmi1DCC79mbyscfForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
export const fBENkzPH2vqcdswB = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fBENkzPH2vqcdswB.url(options),
    method: 'get',
})

fBENkzPH2vqcdswB.definition = {
    methods: ["get","head"],
    url: '/api/v1/hr/staff-attendance/template',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
fBENkzPH2vqcdswB.url = (options?: RouteQueryOptions) => {
    return fBENkzPH2vqcdswB.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
fBENkzPH2vqcdswB.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fBENkzPH2vqcdswB.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
fBENkzPH2vqcdswB.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fBENkzPH2vqcdswB.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
    const fBENkzPH2vqcdswBForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fBENkzPH2vqcdswB.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
        fBENkzPH2vqcdswBForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fBENkzPH2vqcdswB.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::fBENkzPH2vqcdswB
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:321
 * @route '/api/v1/hr/staff-attendance/template'
 */
        fBENkzPH2vqcdswBForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fBENkzPH2vqcdswB.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fBENkzPH2vqcdswB.form = fBENkzPH2vqcdswBForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::method21l8Mbn8yLdkZVAC
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:332
 * @route '/api/v1/hr/staff-attendance/import'
 */
export const method21l8Mbn8yLdkZVAC = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method21l8Mbn8yLdkZVAC.url(options),
    method: 'post',
})

method21l8Mbn8yLdkZVAC.definition = {
    methods: ["post"],
    url: '/api/v1/hr/staff-attendance/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::method21l8Mbn8yLdkZVAC
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:332
 * @route '/api/v1/hr/staff-attendance/import'
 */
method21l8Mbn8yLdkZVAC.url = (options?: RouteQueryOptions) => {
    return method21l8Mbn8yLdkZVAC.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::method21l8Mbn8yLdkZVAC
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:332
 * @route '/api/v1/hr/staff-attendance/import'
 */
method21l8Mbn8yLdkZVAC.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method21l8Mbn8yLdkZVAC.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::method21l8Mbn8yLdkZVAC
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:332
 * @route '/api/v1/hr/staff-attendance/import'
 */
    const method21l8Mbn8yLdkZVACForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: method21l8Mbn8yLdkZVAC.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::method21l8Mbn8yLdkZVAC
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:332
 * @route '/api/v1/hr/staff-attendance/import'
 */
        method21l8Mbn8yLdkZVACForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: method21l8Mbn8yLdkZVAC.url(options),
            method: 'post',
        })
    
    method21l8Mbn8yLdkZVAC.form = method21l8Mbn8yLdkZVACForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::GkOdwZxDXfzY9oGD
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:137
 * @route '/api/v1/hr/staff-attendance/mark-cell'
 */
export const GkOdwZxDXfzY9oGD = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GkOdwZxDXfzY9oGD.url(options),
    method: 'post',
})

GkOdwZxDXfzY9oGD.definition = {
    methods: ["post"],
    url: '/api/v1/hr/staff-attendance/mark-cell',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::GkOdwZxDXfzY9oGD
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:137
 * @route '/api/v1/hr/staff-attendance/mark-cell'
 */
GkOdwZxDXfzY9oGD.url = (options?: RouteQueryOptions) => {
    return GkOdwZxDXfzY9oGD.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::GkOdwZxDXfzY9oGD
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:137
 * @route '/api/v1/hr/staff-attendance/mark-cell'
 */
GkOdwZxDXfzY9oGD.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GkOdwZxDXfzY9oGD.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::GkOdwZxDXfzY9oGD
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:137
 * @route '/api/v1/hr/staff-attendance/mark-cell'
 */
    const GkOdwZxDXfzY9oGDForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: GkOdwZxDXfzY9oGD.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::GkOdwZxDXfzY9oGD
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:137
 * @route '/api/v1/hr/staff-attendance/mark-cell'
 */
        GkOdwZxDXfzY9oGDForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: GkOdwZxDXfzY9oGD.url(options),
            method: 'post',
        })
    
    GkOdwZxDXfzY9oGD.form = GkOdwZxDXfzY9oGDForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ZEyUFYr1QBOmWpMe
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:215
 * @route '/api/v1/hr/staff-attendance/{userId}/mark-left'
 */
export const ZEyUFYr1QBOmWpMe = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ZEyUFYr1QBOmWpMe.url(args, options),
    method: 'post',
})

ZEyUFYr1QBOmWpMe.definition = {
    methods: ["post"],
    url: '/api/v1/hr/staff-attendance/{userId}/mark-left',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ZEyUFYr1QBOmWpMe
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:215
 * @route '/api/v1/hr/staff-attendance/{userId}/mark-left'
 */
ZEyUFYr1QBOmWpMe.url = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { userId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    userId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        userId: args.userId,
                }

    return ZEyUFYr1QBOmWpMe.definition.url
            .replace('{userId}', parsedArgs.userId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ZEyUFYr1QBOmWpMe
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:215
 * @route '/api/v1/hr/staff-attendance/{userId}/mark-left'
 */
ZEyUFYr1QBOmWpMe.post = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ZEyUFYr1QBOmWpMe.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ZEyUFYr1QBOmWpMe
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:215
 * @route '/api/v1/hr/staff-attendance/{userId}/mark-left'
 */
    const ZEyUFYr1QBOmWpMeForm = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ZEyUFYr1QBOmWpMe.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::ZEyUFYr1QBOmWpMe
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:215
 * @route '/api/v1/hr/staff-attendance/{userId}/mark-left'
 */
        ZEyUFYr1QBOmWpMeForm.post = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ZEyUFYr1QBOmWpMe.url(args, options),
            method: 'post',
        })
    
    ZEyUFYr1QBOmWpMe.form = ZEyUFYr1QBOmWpMeForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::p6xjXyEvE2MJhm2B
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:267
 * @route '/api/v1/hr/staff-attendance/{userId}/reactivate'
 */
export const p6xjXyEvE2MJhm2B = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: p6xjXyEvE2MJhm2B.url(args, options),
    method: 'post',
})

p6xjXyEvE2MJhm2B.definition = {
    methods: ["post"],
    url: '/api/v1/hr/staff-attendance/{userId}/reactivate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::p6xjXyEvE2MJhm2B
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:267
 * @route '/api/v1/hr/staff-attendance/{userId}/reactivate'
 */
p6xjXyEvE2MJhm2B.url = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { userId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    userId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        userId: args.userId,
                }

    return p6xjXyEvE2MJhm2B.definition.url
            .replace('{userId}', parsedArgs.userId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::p6xjXyEvE2MJhm2B
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:267
 * @route '/api/v1/hr/staff-attendance/{userId}/reactivate'
 */
p6xjXyEvE2MJhm2B.post = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: p6xjXyEvE2MJhm2B.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::p6xjXyEvE2MJhm2B
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:267
 * @route '/api/v1/hr/staff-attendance/{userId}/reactivate'
 */
    const p6xjXyEvE2MJhm2BForm = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: p6xjXyEvE2MJhm2B.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::p6xjXyEvE2MJhm2B
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:267
 * @route '/api/v1/hr/staff-attendance/{userId}/reactivate'
 */
        p6xjXyEvE2MJhm2BForm.post = (args: { userId: string | number } | [userId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: p6xjXyEvE2MJhm2B.url(args, options),
            method: 'post',
        })
    
    p6xjXyEvE2MJhm2B.form = p6xjXyEvE2MJhm2BForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
export const VFaAIxDRV34XuvoJ = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: VFaAIxDRV34XuvoJ.url(options),
    method: 'get',
})

VFaAIxDRV34XuvoJ.definition = {
    methods: ["get","head"],
    url: '/api/v1/hr/staff-attendance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
VFaAIxDRV34XuvoJ.url = (options?: RouteQueryOptions) => {
    return VFaAIxDRV34XuvoJ.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
VFaAIxDRV34XuvoJ.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: VFaAIxDRV34XuvoJ.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
VFaAIxDRV34XuvoJ.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: VFaAIxDRV34XuvoJ.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
    const VFaAIxDRV34XuvoJForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: VFaAIxDRV34XuvoJ.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
        VFaAIxDRV34XuvoJForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: VFaAIxDRV34XuvoJ.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::VFaAIxDRV34XuvoJ
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:19
 * @route '/api/v1/hr/staff-attendance'
 */
        VFaAIxDRV34XuvoJForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: VFaAIxDRV34XuvoJ.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    VFaAIxDRV34XuvoJ.form = VFaAIxDRV34XuvoJForm
/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::xeHX1KdU14NHupkO
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:105
 * @route '/api/v1/hr/staff-attendance'
 */
export const xeHX1KdU14NHupkO = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: xeHX1KdU14NHupkO.url(options),
    method: 'post',
})

xeHX1KdU14NHupkO.definition = {
    methods: ["post"],
    url: '/api/v1/hr/staff-attendance',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::xeHX1KdU14NHupkO
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:105
 * @route '/api/v1/hr/staff-attendance'
 */
xeHX1KdU14NHupkO.url = (options?: RouteQueryOptions) => {
    return xeHX1KdU14NHupkO.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::xeHX1KdU14NHupkO
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:105
 * @route '/api/v1/hr/staff-attendance'
 */
xeHX1KdU14NHupkO.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: xeHX1KdU14NHupkO.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::xeHX1KdU14NHupkO
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:105
 * @route '/api/v1/hr/staff-attendance'
 */
    const xeHX1KdU14NHupkOForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: xeHX1KdU14NHupkO.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\HR\StaffAttendanceController::xeHX1KdU14NHupkO
 * @see app/Http/Controllers/Api/V1/HR/StaffAttendanceController.php:105
 * @route '/api/v1/hr/staff-attendance'
 */
        xeHX1KdU14NHupkOForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: xeHX1KdU14NHupkO.url(options),
            method: 'post',
        })
    
    xeHX1KdU14NHupkO.form = xeHX1KdU14NHupkOForm
const generated = {
    hsME4Z5AelG2Nx67: Object.assign(hsME4Z5AelG2Nx67, hsME4Z5AelG2Nx67),
ovmi1DCC79mbyscf: Object.assign(ovmi1DCC79mbyscf, ovmi1DCC79mbyscf),
fBENkzPH2vqcdswB: Object.assign(fBENkzPH2vqcdswB, fBENkzPH2vqcdswB),
21l8Mbn8yLdkZVAC: Object.assign(method21l8Mbn8yLdkZVAC, method21l8Mbn8yLdkZVAC),
GkOdwZxDXfzY9oGD: Object.assign(GkOdwZxDXfzY9oGD, GkOdwZxDXfzY9oGD),
ZEyUFYr1QBOmWpMe: Object.assign(ZEyUFYr1QBOmWpMe, ZEyUFYr1QBOmWpMe),
p6xjXyEvE2MJhm2B: Object.assign(p6xjXyEvE2MJhm2B, p6xjXyEvE2MJhm2B),
VFaAIxDRV34XuvoJ: Object.assign(VFaAIxDRV34XuvoJ, VFaAIxDRV34XuvoJ),
xeHX1KdU14NHupkO: Object.assign(xeHX1KdU14NHupkO, xeHX1KdU14NHupkO),
}

export default generated