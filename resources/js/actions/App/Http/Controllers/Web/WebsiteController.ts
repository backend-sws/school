import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
export const aboutUs = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: aboutUs.url(options),
    method: 'get',
})

aboutUs.definition = {
    methods: ["get","head"],
    url: '/about-us',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
aboutUs.url = (options?: RouteQueryOptions) => {
    return aboutUs.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
aboutUs.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: aboutUs.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
aboutUs.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: aboutUs.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
    const aboutUsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: aboutUs.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
        aboutUsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: aboutUs.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::aboutUs
 * @see app/Http/Controllers/Web/WebsiteController.php:190
 * @route '/about-us'
 */
        aboutUsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: aboutUs.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    aboutUs.form = aboutUsForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
export const contact = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})

contact.definition = {
    methods: ["get","head"],
    url: '/contact',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
contact.url = (options?: RouteQueryOptions) => {
    return contact.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
contact.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
contact.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: contact.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
    const contactForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: contact.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
        contactForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: contact.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::contact
 * @see app/Http/Controllers/Web/WebsiteController.php:263
 * @route '/contact'
 */
        contactForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: contact.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    contact.form = contactForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
export const gallery = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: gallery.url(options),
    method: 'get',
})

gallery.definition = {
    methods: ["get","head"],
    url: '/gallery',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
gallery.url = (options?: RouteQueryOptions) => {
    return gallery.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
gallery.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: gallery.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
gallery.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: gallery.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
    const galleryForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: gallery.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
        galleryForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: gallery.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::gallery
 * @see app/Http/Controllers/Web/WebsiteController.php:163
 * @route '/gallery'
 */
        galleryForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: gallery.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    gallery.form = galleryForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
export const approval = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: approval.url(options),
    method: 'get',
})

approval.definition = {
    methods: ["get","head"],
    url: '/approval',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
approval.url = (options?: RouteQueryOptions) => {
    return approval.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
approval.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: approval.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
approval.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: approval.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
    const approvalForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: approval.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
        approvalForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: approval.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::approval
 * @see app/Http/Controllers/Web/WebsiteController.php:272
 * @route '/approval'
 */
        approvalForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: approval.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    approval.form = approvalForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
export const academics = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academics.url(options),
    method: 'get',
})

academics.definition = {
    methods: ["get","head"],
    url: '/academics',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
academics.url = (options?: RouteQueryOptions) => {
    return academics.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
academics.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academics.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
academics.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: academics.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
    const academicsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: academics.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
        academicsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: academics.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::academics
 * @see app/Http/Controllers/Web/WebsiteController.php:282
 * @route '/academics'
 */
        academicsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: academics.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    academics.form = academicsForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
export const departments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: departments.url(options),
    method: 'get',
})

departments.definition = {
    methods: ["get","head"],
    url: '/departments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
departments.url = (options?: RouteQueryOptions) => {
    return departments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
departments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: departments.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
departments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: departments.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
    const departmentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: departments.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
        departmentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: departments.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::departments
 * @see app/Http/Controllers/Web/WebsiteController.php:465
 * @route '/departments'
 */
        departmentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: departments.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    departments.form = departmentsForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
export const facilities = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: facilities.url(options),
    method: 'get',
})

facilities.definition = {
    methods: ["get","head"],
    url: '/facilities',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
facilities.url = (options?: RouteQueryOptions) => {
    return facilities.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
facilities.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: facilities.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
facilities.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: facilities.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
    const facilitiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: facilities.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
        facilitiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: facilities.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::facilities
 * @see app/Http/Controllers/Web/WebsiteController.php:476
 * @route '/facilities'
 */
        facilitiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: facilities.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    facilities.form = facilitiesForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
export const trainingPlacement = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: trainingPlacement.url(options),
    method: 'get',
})

trainingPlacement.definition = {
    methods: ["get","head"],
    url: '/training-placement',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
trainingPlacement.url = (options?: RouteQueryOptions) => {
    return trainingPlacement.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
trainingPlacement.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: trainingPlacement.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
trainingPlacement.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: trainingPlacement.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
    const trainingPlacementForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: trainingPlacement.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
        trainingPlacementForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: trainingPlacement.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::trainingPlacement
 * @see app/Http/Controllers/Web/WebsiteController.php:486
 * @route '/training-placement'
 */
        trainingPlacementForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: trainingPlacement.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    trainingPlacement.form = trainingPlacementForm
/**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
export const apply = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: apply.url(options),
    method: 'get',
})

apply.definition = {
    methods: ["get","head"],
    url: '/apply',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
apply.url = (options?: RouteQueryOptions) => {
    return apply.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
apply.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: apply.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
apply.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: apply.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
    const applyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: apply.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
        applyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: apply.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Web\WebsiteController::apply
 * @see app/Http/Controllers/Web/WebsiteController.php:512
 * @route '/apply'
 */
        applyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: apply.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    apply.form = applyForm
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
const WebsiteController = { aboutUs, contact, gallery, approval, academics, departments, facilities, trainingPlacement, apply, feePayment, sitemap }

export default WebsiteController