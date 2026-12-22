import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
export const options = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/admission/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
options.url = (routeOptions?: RouteQueryOptions) => {
    return options.definition.url
 + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
options.get = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
options.head = (routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(routeOptions),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
    const optionsForm = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: options.url(
            
                            routeOptions
                   ),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
        optionsForm.get = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: options.url(
                
                                routeOptions
                           ),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::options
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:27
 * @route '/api/v1/public/admission/options'
 */
        optionsForm.head = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: options.url({
                        [routeOptions?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(routeOptions?.query ?? routeOptions?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    options.form = optionsForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::submit
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:175
 * @route '/api/v1/public/admission/apply'
 */
export const submit = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/api/v1/public/admission/apply',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::submit
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:175
 * @route '/api/v1/public/admission/apply'
 */
submit.url = (options?: RouteQueryOptions) => {
    return submit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::submit
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:175
 * @route '/api/v1/public/admission/apply'
 */
submit.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::submit
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:175
 * @route '/api/v1/public/admission/apply'
 */
    const submitForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: submit.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::submit
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:175
 * @route '/api/v1/public/admission/apply'
 */
        submitForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: submit.url(options),
            method: 'post',
        })
    
    submit.form = submitForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
export const track = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: track.url(options),
    method: 'get',
})

track.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/admission/track',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
track.url = (options?: RouteQueryOptions) => {
    return track.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
track.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: track.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
track.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: track.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
    const trackForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: track.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
        trackForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: track.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::track
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:0
 * @route '/api/v1/public/admission/track'
 */
        trackForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: track.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    track.form = trackForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::createOrder
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:417
 * @route '/api/v1/public/admission/create-order'
 */
export const createOrder = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createOrder.url(options),
    method: 'post',
})

createOrder.definition = {
    methods: ["post"],
    url: '/api/v1/public/admission/create-order',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::createOrder
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:417
 * @route '/api/v1/public/admission/create-order'
 */
createOrder.url = (options?: RouteQueryOptions) => {
    return createOrder.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::createOrder
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:417
 * @route '/api/v1/public/admission/create-order'
 */
createOrder.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createOrder.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::createOrder
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:417
 * @route '/api/v1/public/admission/create-order'
 */
    const createOrderForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: createOrder.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::createOrder
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:417
 * @route '/api/v1/public/admission/create-order'
 */
        createOrderForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: createOrder.url(options),
            method: 'post',
        })
    
    createOrder.form = createOrderForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyPayment
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:447
 * @route '/api/v1/public/admission/verify-payment'
 */
export const verifyPayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyPayment.url(options),
    method: 'post',
})

verifyPayment.definition = {
    methods: ["post"],
    url: '/api/v1/public/admission/verify-payment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyPayment
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:447
 * @route '/api/v1/public/admission/verify-payment'
 */
verifyPayment.url = (options?: RouteQueryOptions) => {
    return verifyPayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyPayment
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:447
 * @route '/api/v1/public/admission/verify-payment'
 */
verifyPayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyPayment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyPayment
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:447
 * @route '/api/v1/public/admission/verify-payment'
 */
    const verifyPaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verifyPayment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyPayment
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:447
 * @route '/api/v1/public/admission/verify-payment'
 */
        verifyPaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verifyPayment.url(options),
            method: 'post',
        })
    
    verifyPayment.form = verifyPaymentForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::sendTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:533
 * @route '/api/v1/public/admission/track/send-otp'
 */
export const sendTrackOtp = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendTrackOtp.url(options),
    method: 'post',
})

sendTrackOtp.definition = {
    methods: ["post"],
    url: '/api/v1/public/admission/track/send-otp',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::sendTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:533
 * @route '/api/v1/public/admission/track/send-otp'
 */
sendTrackOtp.url = (options?: RouteQueryOptions) => {
    return sendTrackOtp.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::sendTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:533
 * @route '/api/v1/public/admission/track/send-otp'
 */
sendTrackOtp.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendTrackOtp.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::sendTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:533
 * @route '/api/v1/public/admission/track/send-otp'
 */
    const sendTrackOtpForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: sendTrackOtp.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::sendTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:533
 * @route '/api/v1/public/admission/track/send-otp'
 */
        sendTrackOtpForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: sendTrackOtp.url(options),
            method: 'post',
        })
    
    sendTrackOtp.form = sendTrackOtpForm
/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:600
 * @route '/api/v1/public/admission/track/verify-otp'
 */
export const verifyTrackOtp = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyTrackOtp.url(options),
    method: 'post',
})

verifyTrackOtp.definition = {
    methods: ["post"],
    url: '/api/v1/public/admission/track/verify-otp',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:600
 * @route '/api/v1/public/admission/track/verify-otp'
 */
verifyTrackOtp.url = (options?: RouteQueryOptions) => {
    return verifyTrackOtp.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:600
 * @route '/api/v1/public/admission/track/verify-otp'
 */
verifyTrackOtp.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyTrackOtp.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:600
 * @route '/api/v1/public/admission/track/verify-otp'
 */
    const verifyTrackOtpForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verifyTrackOtp.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\PublicAdmission\PublicAdmissionController::verifyTrackOtp
 * @see app/Http/Controllers/Api/V1/PublicAdmission/PublicAdmissionController.php:600
 * @route '/api/v1/public/admission/track/verify-otp'
 */
        verifyTrackOtpForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verifyTrackOtp.url(options),
            method: 'post',
        })
    
    verifyTrackOtp.form = verifyTrackOtpForm
const PublicAdmissionController = { options, submit, track, createOrder, verifyPayment, sendTrackOtp, verifyTrackOtp }

export default PublicAdmissionController