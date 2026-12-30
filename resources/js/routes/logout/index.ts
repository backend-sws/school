import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
 * @see routes/web.php:191
 * @route '/logout'
 */
export const fallback = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fallback.url(options),
    method: 'get',
})

fallback.definition = {
    methods: ["get","head"],
    url: '/logout',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:191
 * @route '/logout'
 */
fallback.url = (options?: RouteQueryOptions) => {
    return fallback.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:191
 * @route '/logout'
 */
fallback.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fallback.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:191
 * @route '/logout'
 */
fallback.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fallback.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:191
 * @route '/logout'
 */
    const fallbackForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fallback.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:191
 * @route '/logout'
 */
        fallbackForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fallback.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:191
 * @route '/logout'
 */
        fallbackForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fallback.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fallback.form = fallbackForm
const logout = {
    fallback: Object.assign(fallback, fallback),
}

export default logout