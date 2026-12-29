import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
export const buYbmOeROlBJ4Svl = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: buYbmOeROlBJ4Svl.url(options),
    method: 'get',
})

buYbmOeROlBJ4Svl.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/sessions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
buYbmOeROlBJ4Svl.url = (options?: RouteQueryOptions) => {
    return buYbmOeROlBJ4Svl.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
buYbmOeROlBJ4Svl.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: buYbmOeROlBJ4Svl.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
buYbmOeROlBJ4Svl.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: buYbmOeROlBJ4Svl.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
    const buYbmOeROlBJ4SvlForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: buYbmOeROlBJ4Svl.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
        buYbmOeROlBJ4SvlForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: buYbmOeROlBJ4Svl.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Organization\SessionController::buYbmOeROlBJ4Svl
 * @see app/Http/Controllers/Api/V1/Organization/SessionController.php:73
 * @route '/api/v1/public/sessions'
 */
        buYbmOeROlBJ4SvlForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: buYbmOeROlBJ4Svl.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    buYbmOeROlBJ4Svl.form = buYbmOeROlBJ4SvlForm
/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
export const v1d045Cy3JTP5xi7 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: v1d045Cy3JTP5xi7.url(options),
    method: 'get',
})

v1d045Cy3JTP5xi7.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/news',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
v1d045Cy3JTP5xi7.url = (options?: RouteQueryOptions) => {
    return v1d045Cy3JTP5xi7.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
v1d045Cy3JTP5xi7.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: v1d045Cy3JTP5xi7.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
v1d045Cy3JTP5xi7.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: v1d045Cy3JTP5xi7.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
    const v1d045Cy3JTP5xi7Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: v1d045Cy3JTP5xi7.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
        v1d045Cy3JTP5xi7Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: v1d045Cy3JTP5xi7.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Website\NewsController::v1d045Cy3JTP5xi7
 * @see app/Http/Controllers/Api/V1/Website/NewsController.php:36
 * @route '/api/v1/public/news'
 */
        v1d045Cy3JTP5xi7Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: v1d045Cy3JTP5xi7.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    v1d045Cy3JTP5xi7.form = v1d045Cy3JTP5xi7Form
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
export const sTuAB9vgvzi17IlV = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sTuAB9vgvzi17IlV.url(options),
    method: 'get',
})

sTuAB9vgvzi17IlV.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/galleries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
sTuAB9vgvzi17IlV.url = (options?: RouteQueryOptions) => {
    return sTuAB9vgvzi17IlV.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
sTuAB9vgvzi17IlV.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sTuAB9vgvzi17IlV.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
sTuAB9vgvzi17IlV.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sTuAB9vgvzi17IlV.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
    const sTuAB9vgvzi17IlVForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: sTuAB9vgvzi17IlV.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
        sTuAB9vgvzi17IlVForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sTuAB9vgvzi17IlV.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Website\GalleryController::sTuAB9vgvzi17IlV
 * @see app/Http/Controllers/Api/V1/Website/GalleryController.php:275
 * @route '/api/v1/public/galleries'
 */
        sTuAB9vgvzi17IlVForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: sTuAB9vgvzi17IlV.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    sTuAB9vgvzi17IlV.form = sTuAB9vgvzi17IlVForm
/**
* @see \App\Http\Controllers\Api\V1\Grievance\ContactController::qKHeOEMNp8mnInSv
 * @see app/Http/Controllers/Api/V1/Grievance/ContactController.php:75
 * @route '/api/v1/public/contact'
 */
export const qKHeOEMNp8mnInSv = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: qKHeOEMNp8mnInSv.url(options),
    method: 'post',
})

qKHeOEMNp8mnInSv.definition = {
    methods: ["post"],
    url: '/api/v1/public/contact',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Grievance\ContactController::qKHeOEMNp8mnInSv
 * @see app/Http/Controllers/Api/V1/Grievance/ContactController.php:75
 * @route '/api/v1/public/contact'
 */
qKHeOEMNp8mnInSv.url = (options?: RouteQueryOptions) => {
    return qKHeOEMNp8mnInSv.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Grievance\ContactController::qKHeOEMNp8mnInSv
 * @see app/Http/Controllers/Api/V1/Grievance/ContactController.php:75
 * @route '/api/v1/public/contact'
 */
qKHeOEMNp8mnInSv.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: qKHeOEMNp8mnInSv.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Grievance\ContactController::qKHeOEMNp8mnInSv
 * @see app/Http/Controllers/Api/V1/Grievance/ContactController.php:75
 * @route '/api/v1/public/contact'
 */
    const qKHeOEMNp8mnInSvForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: qKHeOEMNp8mnInSv.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Grievance\ContactController::qKHeOEMNp8mnInSv
 * @see app/Http/Controllers/Api/V1/Grievance/ContactController.php:75
 * @route '/api/v1/public/contact'
 */
        qKHeOEMNp8mnInSvForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: qKHeOEMNp8mnInSv.url(options),
            method: 'post',
        })
    
    qKHeOEMNp8mnInSv.form = qKHeOEMNp8mnInSvForm
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
export const method4cOQHHTJzbDYBPWb = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: method4cOQHHTJzbDYBPWb.url(options),
    method: 'get',
})

method4cOQHHTJzbDYBPWb.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/asset',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
method4cOQHHTJzbDYBPWb.url = (options?: RouteQueryOptions) => {
    return method4cOQHHTJzbDYBPWb.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
method4cOQHHTJzbDYBPWb.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: method4cOQHHTJzbDYBPWb.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
method4cOQHHTJzbDYBPWb.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: method4cOQHHTJzbDYBPWb.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
    const method4cOQHHTJzbDYBPWbForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: method4cOQHHTJzbDYBPWb.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
        method4cOQHHTJzbDYBPWbForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: method4cOQHHTJzbDYBPWb.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::method4cOQHHTJzbDYBPWb
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/r2/asset'
 */
        method4cOQHHTJzbDYBPWbForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: method4cOQHHTJzbDYBPWb.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    method4cOQHHTJzbDYBPWb.form = method4cOQHHTJzbDYBPWbForm
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
export const xn7ULaJWMvVFSuQS = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: xn7ULaJWMvVFSuQS.url(options),
    method: 'get',
})

xn7ULaJWMvVFSuQS.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/public/r2/asset',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
xn7ULaJWMvVFSuQS.url = (options?: RouteQueryOptions) => {
    return xn7ULaJWMvVFSuQS.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
xn7ULaJWMvVFSuQS.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: xn7ULaJWMvVFSuQS.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
xn7ULaJWMvVFSuQS.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: xn7ULaJWMvVFSuQS.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
    const xn7ULaJWMvVFSuQSForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: xn7ULaJWMvVFSuQS.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
        xn7ULaJWMvVFSuQSForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: xn7ULaJWMvVFSuQS.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::xn7ULaJWMvVFSuQS
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:251
 * @route '/api/v1/public/public/r2/asset'
 */
        xn7ULaJWMvVFSuQSForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: xn7ULaJWMvVFSuQS.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    xn7ULaJWMvVFSuQS.form = xn7ULaJWMvVFSuQSForm
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
export const r2Q9xTF01AiUbC9d = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: r2Q9xTF01AiUbC9d.url(options),
    method: 'get',
})

r2Q9xTF01AiUbC9d.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/view-url',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
r2Q9xTF01AiUbC9d.url = (options?: RouteQueryOptions) => {
    return r2Q9xTF01AiUbC9d.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
r2Q9xTF01AiUbC9d.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: r2Q9xTF01AiUbC9d.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
r2Q9xTF01AiUbC9d.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: r2Q9xTF01AiUbC9d.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
    const r2Q9xTF01AiUbC9dForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: r2Q9xTF01AiUbC9d.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
        r2Q9xTF01AiUbC9dForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: r2Q9xTF01AiUbC9d.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::r2Q9xTF01AiUbC9d
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:160
 * @route '/api/v1/public/r2/view-url'
 */
        r2Q9xTF01AiUbC9dForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: r2Q9xTF01AiUbC9d.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    r2Q9xTF01AiUbC9d.form = r2Q9xTF01AiUbC9dForm
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
export const WtArxVt0zMuKDAT9 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: WtArxVt0zMuKDAT9.url(options),
    method: 'get',
})

WtArxVt0zMuKDAT9.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/r2/proxy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
WtArxVt0zMuKDAT9.url = (options?: RouteQueryOptions) => {
    return WtArxVt0zMuKDAT9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
WtArxVt0zMuKDAT9.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: WtArxVt0zMuKDAT9.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
WtArxVt0zMuKDAT9.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: WtArxVt0zMuKDAT9.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
    const WtArxVt0zMuKDAT9Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: WtArxVt0zMuKDAT9.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
        WtArxVt0zMuKDAT9Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: WtArxVt0zMuKDAT9.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::WtArxVt0zMuKDAT9
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:301
 * @route '/api/v1/public/r2/proxy'
 */
        WtArxVt0zMuKDAT9Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: WtArxVt0zMuKDAT9.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    WtArxVt0zMuKDAT9.form = WtArxVt0zMuKDAT9Form
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::PZkJZUswDS55dQry
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
export const PZkJZUswDS55dQry = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: PZkJZUswDS55dQry.url(options),
    method: 'post',
})

PZkJZUswDS55dQry.definition = {
    methods: ["post"],
    url: '/api/v1/public/r2/upload-url',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::PZkJZUswDS55dQry
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
PZkJZUswDS55dQry.url = (options?: RouteQueryOptions) => {
    return PZkJZUswDS55dQry.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::PZkJZUswDS55dQry
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
PZkJZUswDS55dQry.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: PZkJZUswDS55dQry.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::PZkJZUswDS55dQry
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
    const PZkJZUswDS55dQryForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: PZkJZUswDS55dQry.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::PZkJZUswDS55dQry
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:90
 * @route '/api/v1/public/r2/upload-url'
 */
        PZkJZUswDS55dQryForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: PZkJZUswDS55dQry.url(options),
            method: 'post',
        })
    
    PZkJZUswDS55dQry.form = PZkJZUswDS55dQryForm
/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::kQYUoQVJiqcVYoYl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
export const kQYUoQVJiqcVYoYl = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: kQYUoQVJiqcVYoYl.url(options),
    method: 'post',
})

kQYUoQVJiqcVYoYl.definition = {
    methods: ["post"],
    url: '/api/v1/public/r2/upload',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::kQYUoQVJiqcVYoYl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
kQYUoQVJiqcVYoYl.url = (options?: RouteQueryOptions) => {
    return kQYUoQVJiqcVYoYl.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::kQYUoQVJiqcVYoYl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
kQYUoQVJiqcVYoYl.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: kQYUoQVJiqcVYoYl.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::kQYUoQVJiqcVYoYl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
    const kQYUoQVJiqcVYoYlForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: kQYUoQVJiqcVYoYl.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\R2\R2Controller::kQYUoQVJiqcVYoYl
 * @see app/Http/Controllers/Api/V1/R2/R2Controller.php:191
 * @route '/api/v1/public/r2/upload'
 */
        kQYUoQVJiqcVYoYlForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: kQYUoQVJiqcVYoYl.url(options),
            method: 'post',
        })
    
    kQYUoQVJiqcVYoYl.form = kQYUoQVJiqcVYoYlForm
/**
* @see \App\Http\Controllers\Api\V1\Grievance\GrievanceController::JLursPMLKpUjlne3
 * @see app/Http/Controllers/Api/V1/Grievance/GrievanceController.php:147
 * @route '/api/v1/public/grievances'
 */
export const JLursPMLKpUjlne3 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: JLursPMLKpUjlne3.url(options),
    method: 'post',
})

JLursPMLKpUjlne3.definition = {
    methods: ["post"],
    url: '/api/v1/public/grievances',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Grievance\GrievanceController::JLursPMLKpUjlne3
 * @see app/Http/Controllers/Api/V1/Grievance/GrievanceController.php:147
 * @route '/api/v1/public/grievances'
 */
JLursPMLKpUjlne3.url = (options?: RouteQueryOptions) => {
    return JLursPMLKpUjlne3.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Grievance\GrievanceController::JLursPMLKpUjlne3
 * @see app/Http/Controllers/Api/V1/Grievance/GrievanceController.php:147
 * @route '/api/v1/public/grievances'
 */
JLursPMLKpUjlne3.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: JLursPMLKpUjlne3.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Grievance\GrievanceController::JLursPMLKpUjlne3
 * @see app/Http/Controllers/Api/V1/Grievance/GrievanceController.php:147
 * @route '/api/v1/public/grievances'
 */
    const JLursPMLKpUjlne3Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: JLursPMLKpUjlne3.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Grievance\GrievanceController::JLursPMLKpUjlne3
 * @see app/Http/Controllers/Api/V1/Grievance/GrievanceController.php:147
 * @route '/api/v1/public/grievances'
 */
        JLursPMLKpUjlne3Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: JLursPMLKpUjlne3.url(options),
            method: 'post',
        })
    
    JLursPMLKpUjlne3.form = JLursPMLKpUjlne3Form
/**
* @see \App\Http\Controllers\Api\V1\Grievance\FeedbackController::method6hpi3FJE1Ur7slC8
 * @see app/Http/Controllers/Api/V1/Grievance/FeedbackController.php:67
 * @route '/api/v1/public/feedback'
 */
export const method6hpi3FJE1Ur7slC8 = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method6hpi3FJE1Ur7slC8.url(options),
    method: 'post',
})

method6hpi3FJE1Ur7slC8.definition = {
    methods: ["post"],
    url: '/api/v1/public/feedback',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Grievance\FeedbackController::method6hpi3FJE1Ur7slC8
 * @see app/Http/Controllers/Api/V1/Grievance/FeedbackController.php:67
 * @route '/api/v1/public/feedback'
 */
method6hpi3FJE1Ur7slC8.url = (options?: RouteQueryOptions) => {
    return method6hpi3FJE1Ur7slC8.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Grievance\FeedbackController::method6hpi3FJE1Ur7slC8
 * @see app/Http/Controllers/Api/V1/Grievance/FeedbackController.php:67
 * @route '/api/v1/public/feedback'
 */
method6hpi3FJE1Ur7slC8.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: method6hpi3FJE1Ur7slC8.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Grievance\FeedbackController::method6hpi3FJE1Ur7slC8
 * @see app/Http/Controllers/Api/V1/Grievance/FeedbackController.php:67
 * @route '/api/v1/public/feedback'
 */
    const method6hpi3FJE1Ur7slC8Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: method6hpi3FJE1Ur7slC8.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Grievance\FeedbackController::method6hpi3FJE1Ur7slC8
 * @see app/Http/Controllers/Api/V1/Grievance/FeedbackController.php:67
 * @route '/api/v1/public/feedback'
 */
        method6hpi3FJE1Ur7slC8Form.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: method6hpi3FJE1Ur7slC8.url(options),
            method: 'post',
        })
    
    method6hpi3FJE1Ur7slC8.form = method6hpi3FJE1Ur7slC8Form
/**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
export const XISWkMchSBQJosHe = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: XISWkMchSBQJosHe.url(args, options),
    method: 'get',
})

XISWkMchSBQJosHe.definition = {
    methods: ["get","head"],
    url: '/api/v1/public/verify/id-card/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
XISWkMchSBQJosHe.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    token: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        token: args.token,
                }

    return XISWkMchSBQJosHe.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
XISWkMchSBQJosHe.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: XISWkMchSBQJosHe.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
XISWkMchSBQJosHe.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: XISWkMchSBQJosHe.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
    const XISWkMchSBQJosHeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: XISWkMchSBQJosHe.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
        XISWkMchSBQJosHeForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: XISWkMchSBQJosHe.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\IdCards\IdCardVerificationController::XISWkMchSBQJosHe
 * @see app/Http/Controllers/Api/V1/IdCards/IdCardVerificationController.php:22
 * @route '/api/v1/public/verify/id-card/{token}'
 */
        XISWkMchSBQJosHeForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: XISWkMchSBQJosHe.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    XISWkMchSBQJosHe.form = XISWkMchSBQJosHeForm
const generated = {
    buYbmOeROlBJ4Svl: Object.assign(buYbmOeROlBJ4Svl, buYbmOeROlBJ4Svl),
v1d045Cy3JTP5xi7: Object.assign(v1d045Cy3JTP5xi7, v1d045Cy3JTP5xi7),
sTuAB9vgvzi17IlV: Object.assign(sTuAB9vgvzi17IlV, sTuAB9vgvzi17IlV),
qKHeOEMNp8mnInSv: Object.assign(qKHeOEMNp8mnInSv, qKHeOEMNp8mnInSv),
4cOQHHTJzbDYBPWb: Object.assign(method4cOQHHTJzbDYBPWb, method4cOQHHTJzbDYBPWb),
xn7ULaJWMvVFSuQS: Object.assign(xn7ULaJWMvVFSuQS, xn7ULaJWMvVFSuQS),
r2Q9xTF01AiUbC9d: Object.assign(r2Q9xTF01AiUbC9d, r2Q9xTF01AiUbC9d),
WtArxVt0zMuKDAT9: Object.assign(WtArxVt0zMuKDAT9, WtArxVt0zMuKDAT9),
PZkJZUswDS55dQry: Object.assign(PZkJZUswDS55dQry, PZkJZUswDS55dQry),
kQYUoQVJiqcVYoYl: Object.assign(kQYUoQVJiqcVYoYl, kQYUoQVJiqcVYoYl),
JLursPMLKpUjlne3: Object.assign(JLursPMLKpUjlne3, JLursPMLKpUjlne3),
6hpi3FJE1Ur7slC8: Object.assign(method6hpi3FJE1Ur7slC8, method6hpi3FJE1Ur7slC8),
XISWkMchSBQJosHe: Object.assign(XISWkMchSBQJosHe, XISWkMchSBQJosHe),
}

export default generated