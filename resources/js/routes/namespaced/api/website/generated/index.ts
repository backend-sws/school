import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::Ua0Rpzg7YcT76AwF
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:226
 * @route '/api/v1/website/galleries/{id}/bulk-update'
 */
export const Ua0Rpzg7YcT76AwF = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: Ua0Rpzg7YcT76AwF.url(args, options),
    method: 'put',
})

Ua0Rpzg7YcT76AwF.definition = {
    methods: ["put"],
    url: '/api/v1/website/galleries/{id}/bulk-update',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::Ua0Rpzg7YcT76AwF
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:226
 * @route '/api/v1/website/galleries/{id}/bulk-update'
 */
Ua0Rpzg7YcT76AwF.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return Ua0Rpzg7YcT76AwF.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::Ua0Rpzg7YcT76AwF
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:226
 * @route '/api/v1/website/galleries/{id}/bulk-update'
 */
Ua0Rpzg7YcT76AwF.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: Ua0Rpzg7YcT76AwF.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::Ua0Rpzg7YcT76AwF
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:226
 * @route '/api/v1/website/galleries/{id}/bulk-update'
 */
    const Ua0Rpzg7YcT76AwFForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: Ua0Rpzg7YcT76AwF.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::Ua0Rpzg7YcT76AwF
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:226
 * @route '/api/v1/website/galleries/{id}/bulk-update'
 */
        Ua0Rpzg7YcT76AwFForm.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: Ua0Rpzg7YcT76AwF.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    Ua0Rpzg7YcT76AwF.form = Ua0Rpzg7YcT76AwFForm
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::SzEbnuIMpYAyexRV
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:99
 * @route '/api/v1/website/gallery-images/sort'
 */
export const SzEbnuIMpYAyexRV = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: SzEbnuIMpYAyexRV.url(options),
    method: 'patch',
})

SzEbnuIMpYAyexRV.definition = {
    methods: ["patch"],
    url: '/api/v1/website/gallery-images/sort',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::SzEbnuIMpYAyexRV
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:99
 * @route '/api/v1/website/gallery-images/sort'
 */
SzEbnuIMpYAyexRV.url = (options?: RouteQueryOptions) => {
    return SzEbnuIMpYAyexRV.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::SzEbnuIMpYAyexRV
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:99
 * @route '/api/v1/website/gallery-images/sort'
 */
SzEbnuIMpYAyexRV.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: SzEbnuIMpYAyexRV.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::SzEbnuIMpYAyexRV
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:99
 * @route '/api/v1/website/gallery-images/sort'
 */
    const SzEbnuIMpYAyexRVForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: SzEbnuIMpYAyexRV.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::SzEbnuIMpYAyexRV
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:99
 * @route '/api/v1/website/gallery-images/sort'
 */
        SzEbnuIMpYAyexRVForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: SzEbnuIMpYAyexRV.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    SzEbnuIMpYAyexRV.form = SzEbnuIMpYAyexRVForm
/**
* @see \App\Http\Controllers\Api\V1\Website\SliderController::e1sC3U6VrmoaCk4F
 * @see app/Http/Controllers/Api/V1/Website/SliderController.php:177
 * @route '/api/v1/website/sliders/{slider}/toggle-status'
 */
export const e1sC3U6VrmoaCk4F = (args: { slider: string | number | { id: string | number } } | [slider: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: e1sC3U6VrmoaCk4F.url(args, options),
    method: 'patch',
})

e1sC3U6VrmoaCk4F.definition = {
    methods: ["patch"],
    url: '/api/v1/website/sliders/{slider}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\SliderController::e1sC3U6VrmoaCk4F
 * @see app/Http/Controllers/Api/V1/Website/SliderController.php:177
 * @route '/api/v1/website/sliders/{slider}/toggle-status'
 */
e1sC3U6VrmoaCk4F.url = (args: { slider: string | number | { id: string | number } } | [slider: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slider: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { slider: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    slider: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        slider: typeof args.slider === 'object'
                ? args.slider.id
                : args.slider,
                }

    return e1sC3U6VrmoaCk4F.definition.url
            .replace('{slider}', parsedArgs.slider.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\SliderController::e1sC3U6VrmoaCk4F
 * @see app/Http/Controllers/Api/V1/Website/SliderController.php:177
 * @route '/api/v1/website/sliders/{slider}/toggle-status'
 */
e1sC3U6VrmoaCk4F.patch = (args: { slider: string | number | { id: string | number } } | [slider: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: e1sC3U6VrmoaCk4F.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\SliderController::e1sC3U6VrmoaCk4F
 * @see app/Http/Controllers/Api/V1/Website/SliderController.php:177
 * @route '/api/v1/website/sliders/{slider}/toggle-status'
 */
    const e1sC3U6VrmoaCk4FForm = (args: { slider: string | number | { id: string | number } } | [slider: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: e1sC3U6VrmoaCk4F.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\SliderController::e1sC3U6VrmoaCk4F
 * @see app/Http/Controllers/Api/V1/Website/SliderController.php:177
 * @route '/api/v1/website/sliders/{slider}/toggle-status'
 */
        e1sC3U6VrmoaCk4FForm.patch = (args: { slider: string | number | { id: string | number } } | [slider: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: e1sC3U6VrmoaCk4F.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    e1sC3U6VrmoaCk4F.form = e1sC3U6VrmoaCk4FForm
/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::sWCw5GAgs4KJ4n1X
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:183
 * @route '/api/v1/website/news/{news}/toggle-status'
 */
export const sWCw5GAgs4KJ4n1X = (args: { news: string | number | { id: string | number } } | [news: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: sWCw5GAgs4KJ4n1X.url(args, options),
    method: 'patch',
})

sWCw5GAgs4KJ4n1X.definition = {
    methods: ["patch"],
    url: '/api/v1/website/news/{news}/toggle-status',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::sWCw5GAgs4KJ4n1X
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:183
 * @route '/api/v1/website/news/{news}/toggle-status'
 */
sWCw5GAgs4KJ4n1X.url = (args: { news: string | number | { id: string | number } } | [news: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { news: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { news: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    news: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        news: typeof args.news === 'object'
                ? args.news.id
                : args.news,
                }

    return sWCw5GAgs4KJ4n1X.definition.url
            .replace('{news}', parsedArgs.news.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::sWCw5GAgs4KJ4n1X
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:183
 * @route '/api/v1/website/news/{news}/toggle-status'
 */
sWCw5GAgs4KJ4n1X.patch = (args: { news: string | number | { id: string | number } } | [news: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: sWCw5GAgs4KJ4n1X.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::sWCw5GAgs4KJ4n1X
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:183
 * @route '/api/v1/website/news/{news}/toggle-status'
 */
    const sWCw5GAgs4KJ4n1XForm = (args: { news: string | number | { id: string | number } } | [news: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: sWCw5GAgs4KJ4n1X.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::sWCw5GAgs4KJ4n1X
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:183
 * @route '/api/v1/website/news/{news}/toggle-status'
 */
        sWCw5GAgs4KJ4n1XForm.patch = (args: { news: string | number | { id: string | number } } | [news: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: sWCw5GAgs4KJ4n1X.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    sWCw5GAgs4KJ4n1X.form = sWCw5GAgs4KJ4n1XForm
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
export const blx0ZOCPZ6uWEAoH = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: blx0ZOCPZ6uWEAoH.url(args, options),
    method: 'get',
})

blx0ZOCPZ6uWEAoH.definition = {
    methods: ["get","head"],
    url: '/api/v1/website/galleries/{gallery}/images',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
blx0ZOCPZ6uWEAoH.url = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { gallery: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    gallery: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        gallery: args.gallery,
                }

    return blx0ZOCPZ6uWEAoH.definition.url
            .replace('{gallery}', parsedArgs.gallery.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
blx0ZOCPZ6uWEAoH.get = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: blx0ZOCPZ6uWEAoH.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
blx0ZOCPZ6uWEAoH.head = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: blx0ZOCPZ6uWEAoH.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
    const blx0ZOCPZ6uWEAoHForm = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: blx0ZOCPZ6uWEAoH.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
        blx0ZOCPZ6uWEAoHForm.get = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: blx0ZOCPZ6uWEAoH.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::blx0ZOCPZ6uWEAoH
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:22
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
        blx0ZOCPZ6uWEAoHForm.head = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: blx0ZOCPZ6uWEAoH.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    blx0ZOCPZ6uWEAoH.form = blx0ZOCPZ6uWEAoHForm
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::emjcuycaip4iy7Jm
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:48
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
export const emjcuycaip4iy7Jm = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: emjcuycaip4iy7Jm.url(args, options),
    method: 'post',
})

emjcuycaip4iy7Jm.definition = {
    methods: ["post"],
    url: '/api/v1/website/galleries/{gallery}/images',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::emjcuycaip4iy7Jm
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:48
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
emjcuycaip4iy7Jm.url = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { gallery: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    gallery: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        gallery: args.gallery,
                }

    return emjcuycaip4iy7Jm.definition.url
            .replace('{gallery}', parsedArgs.gallery.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::emjcuycaip4iy7Jm
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:48
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
emjcuycaip4iy7Jm.post = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: emjcuycaip4iy7Jm.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::emjcuycaip4iy7Jm
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:48
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
    const emjcuycaip4iy7JmForm = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: emjcuycaip4iy7Jm.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryImageController::emjcuycaip4iy7Jm
 * @see app/Http/Controllers/Api/V1/Website/GalleryImageController.php:48
 * @route '/api/v1/website/galleries/{gallery}/images'
 */
        emjcuycaip4iy7JmForm.post = (args: { gallery: string | number } | [gallery: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: emjcuycaip4iy7Jm.url(args, options),
            method: 'post',
        })
    
    emjcuycaip4iy7Jm.form = emjcuycaip4iy7JmForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
export const fWryVdHxpUDoF8hR = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fWryVdHxpUDoF8hR.url(options),
    method: 'get',
})

fWryVdHxpUDoF8hR.definition = {
    methods: ["get","head"],
    url: '/api/v1/website/builder/themes',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
fWryVdHxpUDoF8hR.url = (options?: RouteQueryOptions) => {
    return fWryVdHxpUDoF8hR.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
fWryVdHxpUDoF8hR.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fWryVdHxpUDoF8hR.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
fWryVdHxpUDoF8hR.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fWryVdHxpUDoF8hR.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
    const fWryVdHxpUDoF8hRForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fWryVdHxpUDoF8hR.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
        fWryVdHxpUDoF8hRForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fWryVdHxpUDoF8hR.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::fWryVdHxpUDoF8hR
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:20
 * @route '/api/v1/website/builder/themes'
 */
        fWryVdHxpUDoF8hRForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fWryVdHxpUDoF8hR.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fWryVdHxpUDoF8hR.form = fWryVdHxpUDoF8hRForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::method0zl1xLkDe6FABZmN
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:30
 * @route '/api/v1/website/builder/themes/activate'
 */
export const method0zl1xLkDe6FABZmN = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method0zl1xLkDe6FABZmN.url(options),
    method: 'post',
})

method0zl1xLkDe6FABZmN.definition = {
    methods: ["post"],
    url: '/api/v1/website/builder/themes/activate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::method0zl1xLkDe6FABZmN
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:30
 * @route '/api/v1/website/builder/themes/activate'
 */
method0zl1xLkDe6FABZmN.url = (options?: RouteQueryOptions) => {
    return method0zl1xLkDe6FABZmN.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::method0zl1xLkDe6FABZmN
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:30
 * @route '/api/v1/website/builder/themes/activate'
 */
method0zl1xLkDe6FABZmN.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method0zl1xLkDe6FABZmN.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::method0zl1xLkDe6FABZmN
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:30
 * @route '/api/v1/website/builder/themes/activate'
 */
    const method0zl1xLkDe6FABZmNForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: method0zl1xLkDe6FABZmN.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::method0zl1xLkDe6FABZmN
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:30
 * @route '/api/v1/website/builder/themes/activate'
 */
        method0zl1xLkDe6FABZmNForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: method0zl1xLkDe6FABZmN.url(options),
            method: 'post',
        })
    
    method0zl1xLkDe6FABZmN.form = method0zl1xLkDe6FABZmNForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
export const E2QVxcG5pdur6vDH = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: E2QVxcG5pdur6vDH.url(args, options),
    method: 'get',
})

E2QVxcG5pdur6vDH.definition = {
    methods: ["get","head"],
    url: '/api/v1/website/builder/sections/{page?}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
E2QVxcG5pdur6vDH.url = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { page: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    page: args[0],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "page",
        ])

    const parsedArgs = {
                        page: args?.page,
                }

    return E2QVxcG5pdur6vDH.definition.url
            .replace('{page?}', parsedArgs.page?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
E2QVxcG5pdur6vDH.get = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: E2QVxcG5pdur6vDH.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
E2QVxcG5pdur6vDH.head = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: E2QVxcG5pdur6vDH.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
    const E2QVxcG5pdur6vDHForm = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: E2QVxcG5pdur6vDH.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
        E2QVxcG5pdur6vDHForm.get = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: E2QVxcG5pdur6vDH.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::E2QVxcG5pdur6vDH
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:47
 * @route '/api/v1/website/builder/sections/{page?}'
 */
        E2QVxcG5pdur6vDHForm.head = (args?: { page?: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: E2QVxcG5pdur6vDH.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    E2QVxcG5pdur6vDH.form = E2QVxcG5pdur6vDHForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::lrLYz6Br6yseRW0A
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:57
 * @route '/api/v1/website/builder/sections/{page}/reorder'
 */
export const lrLYz6Br6yseRW0A = (args: { page: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lrLYz6Br6yseRW0A.url(args, options),
    method: 'post',
})

lrLYz6Br6yseRW0A.definition = {
    methods: ["post"],
    url: '/api/v1/website/builder/sections/{page}/reorder',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::lrLYz6Br6yseRW0A
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:57
 * @route '/api/v1/website/builder/sections/{page}/reorder'
 */
lrLYz6Br6yseRW0A.url = (args: { page: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { page: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    page: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        page: args.page,
                }

    return lrLYz6Br6yseRW0A.definition.url
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::lrLYz6Br6yseRW0A
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:57
 * @route '/api/v1/website/builder/sections/{page}/reorder'
 */
lrLYz6Br6yseRW0A.post = (args: { page: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lrLYz6Br6yseRW0A.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::lrLYz6Br6yseRW0A
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:57
 * @route '/api/v1/website/builder/sections/{page}/reorder'
 */
    const lrLYz6Br6yseRW0AForm = (args: { page: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: lrLYz6Br6yseRW0A.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::lrLYz6Br6yseRW0A
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:57
 * @route '/api/v1/website/builder/sections/{page}/reorder'
 */
        lrLYz6Br6yseRW0AForm.post = (args: { page: string | number } | [page: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: lrLYz6Br6yseRW0A.url(args, options),
            method: 'post',
        })
    
    lrLYz6Br6yseRW0A.form = lrLYz6Br6yseRW0AForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::oHHHfyYqePHFYF48
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:77
 * @route '/api/v1/website/builder/sections/{page}/{section}'
 */
export const oHHHfyYqePHFYF48 = (args: { page: string | number, section: string | number } | [page: string | number, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: oHHHfyYqePHFYF48.url(args, options),
    method: 'patch',
})

oHHHfyYqePHFYF48.definition = {
    methods: ["patch"],
    url: '/api/v1/website/builder/sections/{page}/{section}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::oHHHfyYqePHFYF48
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:77
 * @route '/api/v1/website/builder/sections/{page}/{section}'
 */
oHHHfyYqePHFYF48.url = (args: { page: string | number, section: string | number } | [page: string | number, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    page: args[0],
                    section: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        page: args.page,
                                section: args.section,
                }

    return oHHHfyYqePHFYF48.definition.url
            .replace('{page}', parsedArgs.page.toString())
            .replace('{section}', parsedArgs.section.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::oHHHfyYqePHFYF48
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:77
 * @route '/api/v1/website/builder/sections/{page}/{section}'
 */
oHHHfyYqePHFYF48.patch = (args: { page: string | number, section: string | number } | [page: string | number, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: oHHHfyYqePHFYF48.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::oHHHfyYqePHFYF48
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:77
 * @route '/api/v1/website/builder/sections/{page}/{section}'
 */
    const oHHHfyYqePHFYF48Form = (args: { page: string | number, section: string | number } | [page: string | number, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: oHHHfyYqePHFYF48.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::oHHHfyYqePHFYF48
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:77
 * @route '/api/v1/website/builder/sections/{page}/{section}'
 */
        oHHHfyYqePHFYF48Form.patch = (args: { page: string | number, section: string | number } | [page: string | number, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: oHHHfyYqePHFYF48.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    oHHHfyYqePHFYF48.form = oHHHfyYqePHFYF48Form
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
export const Qres1cIV1vqK4DDI = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: Qres1cIV1vqK4DDI.url(options),
    method: 'get',
})

Qres1cIV1vqK4DDI.definition = {
    methods: ["get","head"],
    url: '/api/v1/website/builder/nav',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
Qres1cIV1vqK4DDI.url = (options?: RouteQueryOptions) => {
    return Qres1cIV1vqK4DDI.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
Qres1cIV1vqK4DDI.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: Qres1cIV1vqK4DDI.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
Qres1cIV1vqK4DDI.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: Qres1cIV1vqK4DDI.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
    const Qres1cIV1vqK4DDIForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: Qres1cIV1vqK4DDI.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
        Qres1cIV1vqK4DDIForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: Qres1cIV1vqK4DDI.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::Qres1cIV1vqK4DDI
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:95
 * @route '/api/v1/website/builder/nav'
 */
        Qres1cIV1vqK4DDIForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: Qres1cIV1vqK4DDI.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    Qres1cIV1vqK4DDI.form = Qres1cIV1vqK4DDIForm
/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::RQNBN7f0apiEPLvV
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:105
 * @route '/api/v1/website/builder/nav'
 */
export const RQNBN7f0apiEPLvV = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: RQNBN7f0apiEPLvV.url(options),
    method: 'post',
})

RQNBN7f0apiEPLvV.definition = {
    methods: ["post"],
    url: '/api/v1/website/builder/nav',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::RQNBN7f0apiEPLvV
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:105
 * @route '/api/v1/website/builder/nav'
 */
RQNBN7f0apiEPLvV.url = (options?: RouteQueryOptions) => {
    return RQNBN7f0apiEPLvV.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::RQNBN7f0apiEPLvV
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:105
 * @route '/api/v1/website/builder/nav'
 */
RQNBN7f0apiEPLvV.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: RQNBN7f0apiEPLvV.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::RQNBN7f0apiEPLvV
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:105
 * @route '/api/v1/website/builder/nav'
 */
    const RQNBN7f0apiEPLvVForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: RQNBN7f0apiEPLvV.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\WebsiteBuilderController::RQNBN7f0apiEPLvV
 * @see app/Http/Controllers/Api/WebsiteBuilderController.php:105
 * @route '/api/v1/website/builder/nav'
 */
        RQNBN7f0apiEPLvVForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: RQNBN7f0apiEPLvV.url(options),
            method: 'post',
        })
    
    RQNBN7f0apiEPLvV.form = RQNBN7f0apiEPLvVForm
const generated = {
    Ua0Rpzg7YcT76AwF: Object.assign(Ua0Rpzg7YcT76AwF, Ua0Rpzg7YcT76AwF),
SzEbnuIMpYAyexRV: Object.assign(SzEbnuIMpYAyexRV, SzEbnuIMpYAyexRV),
e1sC3U6VrmoaCk4F: Object.assign(e1sC3U6VrmoaCk4F, e1sC3U6VrmoaCk4F),
sWCw5GAgs4KJ4n1X: Object.assign(sWCw5GAgs4KJ4n1X, sWCw5GAgs4KJ4n1X),
blx0ZOCPZ6uWEAoH: Object.assign(blx0ZOCPZ6uWEAoH, blx0ZOCPZ6uWEAoH),
emjcuycaip4iy7Jm: Object.assign(emjcuycaip4iy7Jm, emjcuycaip4iy7Jm),
fWryVdHxpUDoF8hR: Object.assign(fWryVdHxpUDoF8hR, fWryVdHxpUDoF8hR),
0zl1xLkDe6FABZmN: Object.assign(method0zl1xLkDe6FABZmN, method0zl1xLkDe6FABZmN),
E2QVxcG5pdur6vDH: Object.assign(E2QVxcG5pdur6vDH, E2QVxcG5pdur6vDH),
lrLYz6Br6yseRW0A: Object.assign(lrLYz6Br6yseRW0A, lrLYz6Br6yseRW0A),
oHHHfyYqePHFYF48: Object.assign(oHHHfyYqePHFYF48, oHHHfyYqePHFYF48),
Qres1cIV1vqK4DDI: Object.assign(Qres1cIV1vqK4DDI, Qres1cIV1vqK4DDI),
RQNBN7f0apiEPLvV: Object.assign(RQNBN7f0apiEPLvV, RQNBN7f0apiEPLvV),
}

export default generated