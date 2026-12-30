import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
export const users = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: users.url(options),
    method: 'get',
})

users.definition = {
    methods: ["get","head"],
    url: '/api/v1/impersonation/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
users.url = (options?: RouteQueryOptions) => {
    return users.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
users.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: users.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
users.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: users.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
    const usersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: users.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
        usersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: users.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::users
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:64
 * @route '/api/v1/impersonation/users'
 */
        usersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: users.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    users.form = usersForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/api/v1/impersonation/leave'
 */
const leaved3a9e80384afadfe3308698f8a2ae9a8 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leaved3a9e80384afadfe3308698f8a2ae9a8.url(options),
    method: 'post',
})

leaved3a9e80384afadfe3308698f8a2ae9a8.definition = {
    methods: ["post"],
    url: '/api/v1/impersonation/leave',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/api/v1/impersonation/leave'
 */
leaved3a9e80384afadfe3308698f8a2ae9a8.url = (options?: RouteQueryOptions) => {
    return leaved3a9e80384afadfe3308698f8a2ae9a8.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/api/v1/impersonation/leave'
 */
leaved3a9e80384afadfe3308698f8a2ae9a8.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leaved3a9e80384afadfe3308698f8a2ae9a8.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/api/v1/impersonation/leave'
 */
    const leaved3a9e80384afadfe3308698f8a2ae9a8Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: leaved3a9e80384afadfe3308698f8a2ae9a8.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/api/v1/impersonation/leave'
 */
        leaved3a9e80384afadfe3308698f8a2ae9a8Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: leaved3a9e80384afadfe3308698f8a2ae9a8.url(options),
            method: 'post',
        })
    
    leaved3a9e80384afadfe3308698f8a2ae9a8.form = leaved3a9e80384afadfe3308698f8a2ae9a8Form
    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/impersonate/leave'
 */
const leavef023561beaa14eb3ca239e8d5ea5d3c5 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leavef023561beaa14eb3ca239e8d5ea5d3c5.url(options),
    method: 'post',
})

leavef023561beaa14eb3ca239e8d5ea5d3c5.definition = {
    methods: ["post"],
    url: '/impersonate/leave',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/impersonate/leave'
 */
leavef023561beaa14eb3ca239e8d5ea5d3c5.url = (options?: RouteQueryOptions) => {
    return leavef023561beaa14eb3ca239e8d5ea5d3c5.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/impersonate/leave'
 */
leavef023561beaa14eb3ca239e8d5ea5d3c5.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leavef023561beaa14eb3ca239e8d5ea5d3c5.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/impersonate/leave'
 */
    const leavef023561beaa14eb3ca239e8d5ea5d3c5Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: leavef023561beaa14eb3ca239e8d5ea5d3c5.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:243
 * @route '/impersonate/leave'
 */
        leavef023561beaa14eb3ca239e8d5ea5d3c5Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: leavef023561beaa14eb3ca239e8d5ea5d3c5.url(options),
            method: 'post',
        })
    
    leavef023561beaa14eb3ca239e8d5ea5d3c5.form = leavef023561beaa14eb3ca239e8d5ea5d3c5Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\Auth\ImpersonationController::leave, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `leave['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const leave = {
    '/api/v1/impersonation/leave': leaved3a9e80384afadfe3308698f8a2ae9a8,
    '/impersonate/leave': leavef023561beaa14eb3ca239e8d5ea5d3c5,
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/api/v1/impersonation/{user}'
 */
const start7ad6eeeaaeca8b70c95dd67c8649fd4b = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start7ad6eeeaaeca8b70c95dd67c8649fd4b.url(args, options),
    method: 'post',
})

start7ad6eeeaaeca8b70c95dd67c8649fd4b.definition = {
    methods: ["post"],
    url: '/api/v1/impersonation/{user}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/api/v1/impersonation/{user}'
 */
start7ad6eeeaaeca8b70c95dd67c8649fd4b.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return start7ad6eeeaaeca8b70c95dd67c8649fd4b.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/api/v1/impersonation/{user}'
 */
start7ad6eeeaaeca8b70c95dd67c8649fd4b.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start7ad6eeeaaeca8b70c95dd67c8649fd4b.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/api/v1/impersonation/{user}'
 */
    const start7ad6eeeaaeca8b70c95dd67c8649fd4bForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: start7ad6eeeaaeca8b70c95dd67c8649fd4b.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/api/v1/impersonation/{user}'
 */
        start7ad6eeeaaeca8b70c95dd67c8649fd4bForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: start7ad6eeeaaeca8b70c95dd67c8649fd4b.url(args, options),
            method: 'post',
        })
    
    start7ad6eeeaaeca8b70c95dd67c8649fd4b.form = start7ad6eeeaaeca8b70c95dd67c8649fd4bForm
    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/impersonate/{user}'
 */
const start886605928e53c6d19f929a1b64bcb75a = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start886605928e53c6d19f929a1b64bcb75a.url(args, options),
    method: 'post',
})

start886605928e53c6d19f929a1b64bcb75a.definition = {
    methods: ["post"],
    url: '/impersonate/{user}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/impersonate/{user}'
 */
start886605928e53c6d19f929a1b64bcb75a.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return start886605928e53c6d19f929a1b64bcb75a.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/impersonate/{user}'
 */
start886605928e53c6d19f929a1b64bcb75a.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start886605928e53c6d19f929a1b64bcb75a.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/impersonate/{user}'
 */
    const start886605928e53c6d19f929a1b64bcb75aForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: start886605928e53c6d19f929a1b64bcb75a.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start
 * @see app/Http/Controllers/Api/V1/Auth/ImpersonationController.php:149
 * @route '/impersonate/{user}'
 */
        start886605928e53c6d19f929a1b64bcb75aForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: start886605928e53c6d19f929a1b64bcb75a.url(args, options),
            method: 'post',
        })
    
    start886605928e53c6d19f929a1b64bcb75a.form = start886605928e53c6d19f929a1b64bcb75aForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\Auth\ImpersonationController::start, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `start['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const start = {
    '/api/v1/impersonation/{user}': start7ad6eeeaaeca8b70c95dd67c8649fd4b,
    '/impersonate/{user}': start886605928e53c6d19f929a1b64bcb75a,
}

const ImpersonationController = { users, leave, start }

export default ImpersonationController