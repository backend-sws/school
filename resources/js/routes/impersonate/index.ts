import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:211
 * @route '/impersonate/leave'
 */
export const leave = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leave.url(options),
    method: 'post',
})

leave.definition = {
    methods: ["post"],
    url: '/impersonate/leave',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:211
 * @route '/impersonate/leave'
 */
leave.url = (options?: RouteQueryOptions) => {
    return leave.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:211
 * @route '/impersonate/leave'
 */
leave.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leave.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:211
 * @route '/impersonate/leave'
 */
    const leaveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: leave.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:211
 * @route '/impersonate/leave'
 */
        leaveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: leave.url(options),
            method: 'post',
        })
    
    leave.form = leaveForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:125
 * @route '/impersonate/{user}'
 */
export const start = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

start.definition = {
    methods: ["post"],
    url: '/impersonate/{user}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:125
 * @route '/impersonate/{user}'
 */
start.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { user: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    user: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return start.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:125
 * @route '/impersonate/{user}'
 */
start.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:125
 * @route '/impersonate/{user}'
 */
    const startForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: start.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:125
 * @route '/impersonate/{user}'
 */
        startForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: start.url(args, options),
            method: 'post',
        })
    
    start.form = startForm
const impersonate = {
    leave: Object.assign(leave, leave),
start: Object.assign(start, start),
}

export default impersonate