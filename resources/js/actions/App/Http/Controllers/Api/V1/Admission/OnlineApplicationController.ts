import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/online-applications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::index
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:28
 * @route '/api/v1/online-applications'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
export const getSettings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getSettings.url(options),
    method: 'get',
})

getSettings.definition = {
    methods: ["get","head"],
    url: '/api/v1/online-applications/settings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
getSettings.url = (options?: RouteQueryOptions) => {
    return getSettings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
getSettings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getSettings.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
getSettings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getSettings.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
    const getSettingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getSettings.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
        getSettingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getSettings.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::getSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:510
 * @route '/api/v1/online-applications/settings'
 */
        getSettingsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getSettings.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getSettings.form = getSettingsForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::updateSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:621
 * @route '/api/v1/online-applications/settings'
 */
export const updateSettings = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

updateSettings.definition = {
    methods: ["post"],
    url: '/api/v1/online-applications/settings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::updateSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:621
 * @route '/api/v1/online-applications/settings'
 */
updateSettings.url = (options?: RouteQueryOptions) => {
    return updateSettings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::updateSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:621
 * @route '/api/v1/online-applications/settings'
 */
updateSettings.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::updateSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:621
 * @route '/api/v1/online-applications/settings'
 */
    const updateSettingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateSettings.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::updateSettings
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:621
 * @route '/api/v1/online-applications/settings'
 */
        updateSettingsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateSettings.url(options),
            method: 'post',
        })
    
    updateSettings.form = updateSettingsForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
export const transactions = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: transactions.url(options),
    method: 'get',
})

transactions.definition = {
    methods: ["get","head"],
    url: '/api/v1/online-applications/transactions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
transactions.url = (options?: RouteQueryOptions) => {
    return transactions.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
transactions.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: transactions.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
transactions.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: transactions.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
    const transactionsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: transactions.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
        transactionsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: transactions.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::transactions
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:458
 * @route '/api/v1/online-applications/transactions'
 */
        transactionsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: transactions.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    transactions.form = transactionsForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::scheduleExam
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:161
 * @route '/api/v1/online-applications/schedule-exam'
 */
export const scheduleExam = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: scheduleExam.url(options),
    method: 'post',
})

scheduleExam.definition = {
    methods: ["post"],
    url: '/api/v1/online-applications/schedule-exam',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::scheduleExam
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:161
 * @route '/api/v1/online-applications/schedule-exam'
 */
scheduleExam.url = (options?: RouteQueryOptions) => {
    return scheduleExam.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::scheduleExam
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:161
 * @route '/api/v1/online-applications/schedule-exam'
 */
scheduleExam.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: scheduleExam.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::scheduleExam
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:161
 * @route '/api/v1/online-applications/schedule-exam'
 */
    const scheduleExamForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: scheduleExam.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::scheduleExam
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:161
 * @route '/api/v1/online-applications/schedule-exam'
 */
        scheduleExamForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: scheduleExam.url(options),
            method: 'post',
        })
    
    scheduleExam.form = scheduleExamForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::publishResults
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:246
 * @route '/api/v1/online-applications/publish-results'
 */
export const publishResults = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishResults.url(options),
    method: 'post',
})

publishResults.definition = {
    methods: ["post"],
    url: '/api/v1/online-applications/publish-results',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::publishResults
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:246
 * @route '/api/v1/online-applications/publish-results'
 */
publishResults.url = (options?: RouteQueryOptions) => {
    return publishResults.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::publishResults
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:246
 * @route '/api/v1/online-applications/publish-results'
 */
publishResults.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: publishResults.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::publishResults
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:246
 * @route '/api/v1/online-applications/publish-results'
 */
    const publishResultsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: publishResults.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::publishResults
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:246
 * @route '/api/v1/online-applications/publish-results'
 */
        publishResultsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: publishResults.url(options),
            method: 'post',
        })
    
    publishResults.form = publishResultsForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
export const show = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/online-applications/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
show.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
show.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
show.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
    const showForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
        showForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::show
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:120
 * @route '/api/v1/online-applications/{id}'
 */
        showForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::verify
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:136
 * @route '/api/v1/online-applications/{id}/verify'
 */
export const verify = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(args, options),
    method: 'post',
})

verify.definition = {
    methods: ["post"],
    url: '/api/v1/online-applications/{id}/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::verify
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:136
 * @route '/api/v1/online-applications/{id}/verify'
 */
verify.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return verify.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::verify
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:136
 * @route '/api/v1/online-applications/{id}/verify'
 */
verify.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::verify
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:136
 * @route '/api/v1/online-applications/{id}/verify'
 */
    const verifyForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verify.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::verify
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:136
 * @route '/api/v1/online-applications/{id}/verify'
 */
        verifyForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verify.url(args, options),
            method: 'post',
        })
    
    verify.form = verifyForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::admit
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:291
 * @route '/api/v1/online-applications/{id}/admit'
 */
export const admit = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: admit.url(args, options),
    method: 'post',
})

admit.definition = {
    methods: ["post"],
    url: '/api/v1/online-applications/{id}/admit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::admit
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:291
 * @route '/api/v1/online-applications/{id}/admit'
 */
admit.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return admit.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::admit
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:291
 * @route '/api/v1/online-applications/{id}/admit'
 */
admit.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: admit.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::admit
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:291
 * @route '/api/v1/online-applications/{id}/admit'
 */
    const admitForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: admit.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::admit
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:291
 * @route '/api/v1/online-applications/{id}/admit'
 */
        admitForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: admit.url(args, options),
            method: 'post',
        })
    
    admit.form = admitForm
/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::destroy
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:675
 * @route '/api/v1/online-applications/{id}'
 */
export const destroy = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/api/v1/online-applications/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::destroy
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:675
 * @route '/api/v1/online-applications/{id}'
 */
destroy.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::destroy
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:675
 * @route '/api/v1/online-applications/{id}'
 */
destroy.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::destroy
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:675
 * @route '/api/v1/online-applications/{id}'
 */
    const destroyForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Admission\OnlineApplicationController::destroy
 * @see app/Http/Controllers/Api/V1/Admission/OnlineApplicationController.php:675
 * @route '/api/v1/online-applications/{id}'
 */
        destroyForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const OnlineApplicationController = { index, getSettings, updateSettings, transactions, scheduleExam, publishResults, show, verify, admit, destroy }

export default OnlineApplicationController