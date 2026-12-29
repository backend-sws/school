import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
export const J6iM8VOvsavccvRy = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: J6iM8VOvsavccvRy.url(options),
    method: 'get',
})

J6iM8VOvsavccvRy.definition = {
    methods: ["get","head"],
    url: '/api/v1/notifications/unread',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
J6iM8VOvsavccvRy.url = (options?: RouteQueryOptions) => {
    return J6iM8VOvsavccvRy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
J6iM8VOvsavccvRy.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: J6iM8VOvsavccvRy.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
J6iM8VOvsavccvRy.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: J6iM8VOvsavccvRy.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
    const J6iM8VOvsavccvRyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: J6iM8VOvsavccvRy.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
        J6iM8VOvsavccvRyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: J6iM8VOvsavccvRy.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::J6iM8VOvsavccvRy
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:59
 * @route '/api/v1/notifications/unread'
 */
        J6iM8VOvsavccvRyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: J6iM8VOvsavccvRy.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    J6iM8VOvsavccvRy.form = J6iM8VOvsavccvRyForm
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::DlyzNirPsqGiV7gz
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:90
 * @route '/api/v1/notifications/{id}/read'
 */
export const DlyzNirPsqGiV7gz = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: DlyzNirPsqGiV7gz.url(args, options),
    method: 'post',
})

DlyzNirPsqGiV7gz.definition = {
    methods: ["post"],
    url: '/api/v1/notifications/{id}/read',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::DlyzNirPsqGiV7gz
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:90
 * @route '/api/v1/notifications/{id}/read'
 */
DlyzNirPsqGiV7gz.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return DlyzNirPsqGiV7gz.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::DlyzNirPsqGiV7gz
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:90
 * @route '/api/v1/notifications/{id}/read'
 */
DlyzNirPsqGiV7gz.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: DlyzNirPsqGiV7gz.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::DlyzNirPsqGiV7gz
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:90
 * @route '/api/v1/notifications/{id}/read'
 */
    const DlyzNirPsqGiV7gzForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: DlyzNirPsqGiV7gz.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::DlyzNirPsqGiV7gz
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:90
 * @route '/api/v1/notifications/{id}/read'
 */
        DlyzNirPsqGiV7gzForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: DlyzNirPsqGiV7gz.url(args, options),
            method: 'post',
        })
    
    DlyzNirPsqGiV7gz.form = DlyzNirPsqGiV7gzForm
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::juHrAmqn12ANiTLB
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:102
 * @route '/api/v1/notifications/read-all'
 */
export const juHrAmqn12ANiTLB = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: juHrAmqn12ANiTLB.url(options),
    method: 'post',
})

juHrAmqn12ANiTLB.definition = {
    methods: ["post"],
    url: '/api/v1/notifications/read-all',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::juHrAmqn12ANiTLB
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:102
 * @route '/api/v1/notifications/read-all'
 */
juHrAmqn12ANiTLB.url = (options?: RouteQueryOptions) => {
    return juHrAmqn12ANiTLB.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::juHrAmqn12ANiTLB
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:102
 * @route '/api/v1/notifications/read-all'
 */
juHrAmqn12ANiTLB.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: juHrAmqn12ANiTLB.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::juHrAmqn12ANiTLB
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:102
 * @route '/api/v1/notifications/read-all'
 */
    const juHrAmqn12ANiTLBForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: juHrAmqn12ANiTLB.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::juHrAmqn12ANiTLB
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:102
 * @route '/api/v1/notifications/read-all'
 */
        juHrAmqn12ANiTLBForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: juHrAmqn12ANiTLB.url(options),
            method: 'post',
        })
    
    juHrAmqn12ANiTLB.form = juHrAmqn12ANiTLBForm
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
export const method78RpkiB55qMMLDci = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: method78RpkiB55qMMLDci.url(args, options),
    method: 'get',
})

method78RpkiB55qMMLDci.definition = {
    methods: ["get","head"],
    url: '/api/v1/notifications/channels/{type}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
method78RpkiB55qMMLDci.url = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { type: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    type: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        type: args.type,
                }

    return method78RpkiB55qMMLDci.definition.url
            .replace('{type}', parsedArgs.type.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
method78RpkiB55qMMLDci.get = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: method78RpkiB55qMMLDci.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
method78RpkiB55qMMLDci.head = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: method78RpkiB55qMMLDci.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
    const method78RpkiB55qMMLDciForm = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: method78RpkiB55qMMLDci.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
        method78RpkiB55qMMLDciForm.get = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: method78RpkiB55qMMLDci.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Notifications\NotificationController::method78RpkiB55qMMLDci
 * @see app/Http/Controllers/Api/V1/Notifications/NotificationController.php:115
 * @route '/api/v1/notifications/channels/{type}'
 */
        method78RpkiB55qMMLDciForm.head = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: method78RpkiB55qMMLDci.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    method78RpkiB55qMMLDci.form = method78RpkiB55qMMLDciForm
/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::Qf8QSqkvDafHFNt8
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:15
 * @route '/api/v1/notifications/push/subscribe'
 */
export const Qf8QSqkvDafHFNt8 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: Qf8QSqkvDafHFNt8.url(options),
    method: 'post',
})

Qf8QSqkvDafHFNt8.definition = {
    methods: ["post"],
    url: '/api/v1/notifications/push/subscribe',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::Qf8QSqkvDafHFNt8
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:15
 * @route '/api/v1/notifications/push/subscribe'
 */
Qf8QSqkvDafHFNt8.url = (options?: RouteQueryOptions) => {
    return Qf8QSqkvDafHFNt8.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::Qf8QSqkvDafHFNt8
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:15
 * @route '/api/v1/notifications/push/subscribe'
 */
Qf8QSqkvDafHFNt8.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: Qf8QSqkvDafHFNt8.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::Qf8QSqkvDafHFNt8
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:15
 * @route '/api/v1/notifications/push/subscribe'
 */
    const Qf8QSqkvDafHFNt8Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: Qf8QSqkvDafHFNt8.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::Qf8QSqkvDafHFNt8
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:15
 * @route '/api/v1/notifications/push/subscribe'
 */
        Qf8QSqkvDafHFNt8Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: Qf8QSqkvDafHFNt8.url(options),
            method: 'post',
        })
    
    Qf8QSqkvDafHFNt8.form = Qf8QSqkvDafHFNt8Form
/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::lmNRRE3gtg9cmWz7
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:34
 * @route '/api/v1/notifications/push/unsubscribe'
 */
export const lmNRRE3gtg9cmWz7 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lmNRRE3gtg9cmWz7.url(options),
    method: 'post',
})

lmNRRE3gtg9cmWz7.definition = {
    methods: ["post"],
    url: '/api/v1/notifications/push/unsubscribe',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::lmNRRE3gtg9cmWz7
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:34
 * @route '/api/v1/notifications/push/unsubscribe'
 */
lmNRRE3gtg9cmWz7.url = (options?: RouteQueryOptions) => {
    return lmNRRE3gtg9cmWz7.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::lmNRRE3gtg9cmWz7
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:34
 * @route '/api/v1/notifications/push/unsubscribe'
 */
lmNRRE3gtg9cmWz7.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lmNRRE3gtg9cmWz7.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::lmNRRE3gtg9cmWz7
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:34
 * @route '/api/v1/notifications/push/unsubscribe'
 */
    const lmNRRE3gtg9cmWz7Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: lmNRRE3gtg9cmWz7.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Notifications\PushSubscriptionController::lmNRRE3gtg9cmWz7
 * @see app/Http/Controllers/Api/V1/Notifications/PushSubscriptionController.php:34
 * @route '/api/v1/notifications/push/unsubscribe'
 */
        lmNRRE3gtg9cmWz7Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: lmNRRE3gtg9cmWz7.url(options),
            method: 'post',
        })
    
    lmNRRE3gtg9cmWz7.form = lmNRRE3gtg9cmWz7Form
const generated = {
    J6iM8VOvsavccvRy: Object.assign(J6iM8VOvsavccvRy, J6iM8VOvsavccvRy),
DlyzNirPsqGiV7gz: Object.assign(DlyzNirPsqGiV7gz, DlyzNirPsqGiV7gz),
juHrAmqn12ANiTLB: Object.assign(juHrAmqn12ANiTLB, juHrAmqn12ANiTLB),
78RpkiB55qMMLDci: Object.assign(method78RpkiB55qMMLDci, method78RpkiB55qMMLDci),
Qf8QSqkvDafHFNt8: Object.assign(Qf8QSqkvDafHFNt8, Qf8QSqkvDafHFNt8),
lmNRRE3gtg9cmWz7: Object.assign(lmNRRE3gtg9cmWz7, lmNRRE3gtg9cmWz7),
}

export default generated