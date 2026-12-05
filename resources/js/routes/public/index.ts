import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
export const feePayment = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: feePayment.url(options),
    method: 'get',
})

feePayment.definition = {
    methods: ["get","head"],
    url: '/fee-payment',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
feePayment.url = (options?: RouteQueryOptions) => {
    return feePayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
feePayment.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: feePayment.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
feePayment.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: feePayment.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
    const feePaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: feePayment.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
        feePaymentForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: feePayment.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::feePayment
 * @see app/Http/Controllers/Web/WebsiteController.php:523
 * @route '/fee-payment'
 */
        feePaymentForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: feePayment.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    feePayment.form = feePaymentForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
export const sitemap = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sitemap.url(options),
    method: 'get',
})

sitemap.definition = {
    methods: ["get","head"],
    url: '/sitemap',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
sitemap.url = (options?: RouteQueryOptions) => {
    return sitemap.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
sitemap.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sitemap.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
sitemap.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sitemap.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
    const sitemapForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: sitemap.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
        sitemapForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sitemap.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::sitemap
 * @see app/Http/Controllers/Web/WebsiteController.php:528
 * @route '/sitemap'
 */
        sitemapForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sitemap.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    sitemap.form = sitemapForm
const publicMethod = {
    feePayment: Object.assign(feePayment, feePayment),
sitemap: Object.assign(sitemap, sitemap),
}

export default publicMethod