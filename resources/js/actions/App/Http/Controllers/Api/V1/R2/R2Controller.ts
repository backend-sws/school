import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
const streamAssetde3fb31e32c113c0f12e24c17f04784a = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: streamAssetde3fb31e32c113c0f12e24c17f04784a.url(options),
    method: 'get',
})

streamAssetde3fb31e32c113c0f12e24c17f04784a.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/asset',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
streamAssetde3fb31e32c113c0f12e24c17f04784a.url = (options?: RouteQueryOptions) => {
    return streamAssetde3fb31e32c113c0f12e24c17f04784a.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
streamAssetde3fb31e32c113c0f12e24c17f04784a.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: streamAssetde3fb31e32c113c0f12e24c17f04784a.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
streamAssetde3fb31e32c113c0f12e24c17f04784a.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: streamAssetde3fb31e32c113c0f12e24c17f04784a.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
    const streamAssetde3fb31e32c113c0f12e24c17f04784aForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: streamAssetde3fb31e32c113c0f12e24c17f04784a.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
        streamAssetde3fb31e32c113c0f12e24c17f04784aForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: streamAssetde3fb31e32c113c0f12e24c17f04784a.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
        streamAssetde3fb31e32c113c0f12e24c17f04784aForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: streamAssetde3fb31e32c113c0f12e24c17f04784a.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    streamAssetde3fb31e32c113c0f12e24c17f04784a.form = streamAssetde3fb31e32c113c0f12e24c17f04784aForm
    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
const streamAssetbcbed740a653411fbdd076ceb23b004c = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: streamAssetbcbed740a653411fbdd076ceb23b004c.url(options),
    method: 'get',
})

streamAssetbcbed740a653411fbdd076ceb23b004c.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/public/r2/asset',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
streamAssetbcbed740a653411fbdd076ceb23b004c.url = (options?: RouteQueryOptions) => {
    return streamAssetbcbed740a653411fbdd076ceb23b004c.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
streamAssetbcbed740a653411fbdd076ceb23b004c.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: streamAssetbcbed740a653411fbdd076ceb23b004c.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
streamAssetbcbed740a653411fbdd076ceb23b004c.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: streamAssetbcbed740a653411fbdd076ceb23b004c.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
    const streamAssetbcbed740a653411fbdd076ceb23b004cForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: streamAssetbcbed740a653411fbdd076ceb23b004c.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
        streamAssetbcbed740a653411fbdd076ceb23b004cForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: streamAssetbcbed740a653411fbdd076ceb23b004c.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
        streamAssetbcbed740a653411fbdd076ceb23b004cForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: streamAssetbcbed740a653411fbdd076ceb23b004c.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    streamAssetbcbed740a653411fbdd076ceb23b004c.form = streamAssetbcbed740a653411fbdd076ceb23b004cForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\R2\R2Controller::streamAsset, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `streamAsset['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const streamAsset = {
    '/api/v1/public/r2/asset': streamAssetde3fb31e32c113c0f12e24c17f04784a,
    '/api/v1/public/public/r2/asset': streamAssetbcbed740a653411fbdd076ceb23b004c,
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
const viewUrldbe971e55ac85f7b7198920155a51c92 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewUrldbe971e55ac85f7b7198920155a51c92.url(options),
    method: 'get',
})

viewUrldbe971e55ac85f7b7198920155a51c92.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/view-url',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
viewUrldbe971e55ac85f7b7198920155a51c92.url = (options?: RouteQueryOptions) => {
    return viewUrldbe971e55ac85f7b7198920155a51c92.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
viewUrldbe971e55ac85f7b7198920155a51c92.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewUrldbe971e55ac85f7b7198920155a51c92.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
viewUrldbe971e55ac85f7b7198920155a51c92.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: viewUrldbe971e55ac85f7b7198920155a51c92.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
    const viewUrldbe971e55ac85f7b7198920155a51c92Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: viewUrldbe971e55ac85f7b7198920155a51c92.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
        viewUrldbe971e55ac85f7b7198920155a51c92Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewUrldbe971e55ac85f7b7198920155a51c92.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
        viewUrldbe971e55ac85f7b7198920155a51c92Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewUrldbe971e55ac85f7b7198920155a51c92.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    viewUrldbe971e55ac85f7b7198920155a51c92.form = viewUrldbe971e55ac85f7b7198920155a51c92Form
    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
const viewUrl7e63562187839c35bdfb6b986f1d06a9 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewUrl7e63562187839c35bdfb6b986f1d06a9.url(options),
    method: 'get',
})

viewUrl7e63562187839c35bdfb6b986f1d06a9.definition = {
    methods: ["get","head"],
    url: '/api/v1/r2/view-url',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
viewUrl7e63562187839c35bdfb6b986f1d06a9.url = (options?: RouteQueryOptions) => {
    return viewUrl7e63562187839c35bdfb6b986f1d06a9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
viewUrl7e63562187839c35bdfb6b986f1d06a9.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewUrl7e63562187839c35bdfb6b986f1d06a9.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
viewUrl7e63562187839c35bdfb6b986f1d06a9.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: viewUrl7e63562187839c35bdfb6b986f1d06a9.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
    const viewUrl7e63562187839c35bdfb6b986f1d06a9Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: viewUrl7e63562187839c35bdfb6b986f1d06a9.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
        viewUrl7e63562187839c35bdfb6b986f1d06a9Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewUrl7e63562187839c35bdfb6b986f1d06a9.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/r2/view-url'
 */
        viewUrl7e63562187839c35bdfb6b986f1d06a9Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewUrl7e63562187839c35bdfb6b986f1d06a9.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    viewUrl7e63562187839c35bdfb6b986f1d06a9.form = viewUrl7e63562187839c35bdfb6b986f1d06a9Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\R2\R2Controller::viewUrl, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `viewUrl['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const viewUrl = {
    '/api/v1/public/r2/view-url': viewUrldbe971e55ac85f7b7198920155a51c92,
    '/api/v1/r2/view-url': viewUrl7e63562187839c35bdfb6b986f1d06a9,
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
const proxy79effe613afba3614253f81fbee87728 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proxy79effe613afba3614253f81fbee87728.url(options),
    method: 'get',
})

proxy79effe613afba3614253f81fbee87728.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/proxy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
proxy79effe613afba3614253f81fbee87728.url = (options?: RouteQueryOptions) => {
    return proxy79effe613afba3614253f81fbee87728.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
proxy79effe613afba3614253f81fbee87728.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proxy79effe613afba3614253f81fbee87728.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
proxy79effe613afba3614253f81fbee87728.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: proxy79effe613afba3614253f81fbee87728.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
    const proxy79effe613afba3614253f81fbee87728Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: proxy79effe613afba3614253f81fbee87728.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
        proxy79effe613afba3614253f81fbee87728Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: proxy79effe613afba3614253f81fbee87728.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
        proxy79effe613afba3614253f81fbee87728Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: proxy79effe613afba3614253f81fbee87728.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    proxy79effe613afba3614253f81fbee87728.form = proxy79effe613afba3614253f81fbee87728Form
    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
const proxya6b06adb45b0e730e4968cb7d82fb296 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proxya6b06adb45b0e730e4968cb7d82fb296.url(options),
    method: 'get',
})

proxya6b06adb45b0e730e4968cb7d82fb296.definition = {
    methods: ["get","head"],
    url: '/api/v1/r2/proxy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
proxya6b06adb45b0e730e4968cb7d82fb296.url = (options?: RouteQueryOptions) => {
    return proxya6b06adb45b0e730e4968cb7d82fb296.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
proxya6b06adb45b0e730e4968cb7d82fb296.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: proxya6b06adb45b0e730e4968cb7d82fb296.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
proxya6b06adb45b0e730e4968cb7d82fb296.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: proxya6b06adb45b0e730e4968cb7d82fb296.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
    const proxya6b06adb45b0e730e4968cb7d82fb296Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: proxya6b06adb45b0e730e4968cb7d82fb296.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
        proxya6b06adb45b0e730e4968cb7d82fb296Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: proxya6b06adb45b0e730e4968cb7d82fb296.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::proxy
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/r2/proxy'
 */
        proxya6b06adb45b0e730e4968cb7d82fb296Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: proxya6b06adb45b0e730e4968cb7d82fb296.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    proxya6b06adb45b0e730e4968cb7d82fb296.form = proxya6b06adb45b0e730e4968cb7d82fb296Form

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\R2\R2Controller::proxy, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `proxy['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const proxy = {
    '/api/v1/public/r2/proxy': proxy79effe613afba3614253f81fbee87728,
    '/api/v1/r2/proxy': proxya6b06adb45b0e730e4968cb7d82fb296,
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
const uploadUrla0d963567d99f6efa44c8146f5024724 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadUrla0d963567d99f6efa44c8146f5024724.url(options),
    method: 'post',
})

uploadUrla0d963567d99f6efa44c8146f5024724.definition = {
    methods: ["post"],
    url: '/api/v1/public/r2/upload-url',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
uploadUrla0d963567d99f6efa44c8146f5024724.url = (options?: RouteQueryOptions) => {
    return uploadUrla0d963567d99f6efa44c8146f5024724.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
uploadUrla0d963567d99f6efa44c8146f5024724.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadUrla0d963567d99f6efa44c8146f5024724.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
    const uploadUrla0d963567d99f6efa44c8146f5024724Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: uploadUrla0d963567d99f6efa44c8146f5024724.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
        uploadUrla0d963567d99f6efa44c8146f5024724Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: uploadUrla0d963567d99f6efa44c8146f5024724.url(options),
            method: 'post',
        })
    
    uploadUrla0d963567d99f6efa44c8146f5024724.form = uploadUrla0d963567d99f6efa44c8146f5024724Form
    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/r2/upload-url'
 */
const uploadUrl384ba971a7acb6501908db3202d584bb = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadUrl384ba971a7acb6501908db3202d584bb.url(options),
    method: 'post',
})

uploadUrl384ba971a7acb6501908db3202d584bb.definition = {
    methods: ["post"],
    url: '/api/v1/r2/upload-url',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/r2/upload-url'
 */
uploadUrl384ba971a7acb6501908db3202d584bb.url = (options?: RouteQueryOptions) => {
    return uploadUrl384ba971a7acb6501908db3202d584bb.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/r2/upload-url'
 */
uploadUrl384ba971a7acb6501908db3202d584bb.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: uploadUrl384ba971a7acb6501908db3202d584bb.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/r2/upload-url'
 */
    const uploadUrl384ba971a7acb6501908db3202d584bbForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: uploadUrl384ba971a7acb6501908db3202d584bb.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/r2/upload-url'
 */
        uploadUrl384ba971a7acb6501908db3202d584bbForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: uploadUrl384ba971a7acb6501908db3202d584bb.url(options),
            method: 'post',
        })
    
    uploadUrl384ba971a7acb6501908db3202d584bb.form = uploadUrl384ba971a7acb6501908db3202d584bbForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\R2\R2Controller::uploadUrl, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `uploadUrl['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const uploadUrl = {
    '/api/v1/public/r2/upload-url': uploadUrla0d963567d99f6efa44c8146f5024724,
    '/api/v1/r2/upload-url': uploadUrl384ba971a7acb6501908db3202d584bb,
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
const upload0e21f4b00f6a1b15f85865be8884b1ea = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upload0e21f4b00f6a1b15f85865be8884b1ea.url(options),
    method: 'post',
})

upload0e21f4b00f6a1b15f85865be8884b1ea.definition = {
    methods: ["post"],
    url: '/api/v1/public/r2/upload',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
upload0e21f4b00f6a1b15f85865be8884b1ea.url = (options?: RouteQueryOptions) => {
    return upload0e21f4b00f6a1b15f85865be8884b1ea.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
upload0e21f4b00f6a1b15f85865be8884b1ea.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upload0e21f4b00f6a1b15f85865be8884b1ea.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
    const upload0e21f4b00f6a1b15f85865be8884b1eaForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: upload0e21f4b00f6a1b15f85865be8884b1ea.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
        upload0e21f4b00f6a1b15f85865be8884b1eaForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: upload0e21f4b00f6a1b15f85865be8884b1ea.url(options),
            method: 'post',
        })
    
    upload0e21f4b00f6a1b15f85865be8884b1ea.form = upload0e21f4b00f6a1b15f85865be8884b1eaForm
    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/r2/upload'
 */
const upload54606f4930db8705b42ee035e1444f7a = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upload54606f4930db8705b42ee035e1444f7a.url(options),
    method: 'post',
})

upload54606f4930db8705b42ee035e1444f7a.definition = {
    methods: ["post"],
    url: '/api/v1/r2/upload',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/r2/upload'
 */
upload54606f4930db8705b42ee035e1444f7a.url = (options?: RouteQueryOptions) => {
    return upload54606f4930db8705b42ee035e1444f7a.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/r2/upload'
 */
upload54606f4930db8705b42ee035e1444f7a.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upload54606f4930db8705b42ee035e1444f7a.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/r2/upload'
 */
    const upload54606f4930db8705b42ee035e1444f7aForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: upload54606f4930db8705b42ee035e1444f7a.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::upload
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/r2/upload'
 */
        upload54606f4930db8705b42ee035e1444f7aForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: upload54606f4930db8705b42ee035e1444f7a.url(options),
            method: 'post',
        })
    
    upload54606f4930db8705b42ee035e1444f7a.form = upload54606f4930db8705b42ee035e1444f7aForm

/**
* Multiple routes resolve to \App\Http\Controllers\Api\V1\R2\R2Controller::upload, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `upload['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const upload = {
    '/api/v1/public/r2/upload': upload0e21f4b00f6a1b15f85865be8884b1ea,
    '/api/v1/r2/upload': upload54606f4930db8705b42ee035e1444f7a,
}

const R2Controller = { streamAsset, viewUrl, proxy, uploadUrl, upload }

export default R2Controller