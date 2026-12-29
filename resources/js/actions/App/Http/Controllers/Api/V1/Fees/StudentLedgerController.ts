import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
export const downloadReceipt = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadReceipt.url(args, options),
    method: 'get',
})

downloadReceipt.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/download-receipt/{payment}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
downloadReceipt.url = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { payment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    payment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        payment: typeof args.payment === 'object'
                ? args.payment.id
                : args.payment,
                }

    return downloadReceipt.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
downloadReceipt.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadReceipt.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
downloadReceipt.head = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadReceipt.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
    const downloadReceiptForm = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadReceipt.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
        downloadReceiptForm.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadReceipt.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:642
 * @route '/api/v1/fees/ledger/download-receipt/{payment}'
 */
        downloadReceiptForm.head = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadReceipt.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    downloadReceipt.form = downloadReceiptForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
export const downloadFamilyReceipt = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadFamilyReceipt.url(args, options),
    method: 'get',
})

downloadFamilyReceipt.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/family/receipt/{payment}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
downloadFamilyReceipt.url = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { payment: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    payment: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        payment: typeof args.payment === 'object'
                ? args.payment.id
                : args.payment,
                }

    return downloadFamilyReceipt.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
downloadFamilyReceipt.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadFamilyReceipt.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
downloadFamilyReceipt.head = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadFamilyReceipt.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
    const downloadFamilyReceiptForm = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadFamilyReceipt.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
        downloadFamilyReceiptForm.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadFamilyReceipt.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::downloadFamilyReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:976
 * @route '/api/v1/fees/ledger/family/receipt/{payment}'
 */
        downloadFamilyReceiptForm.head = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadFamilyReceipt.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    downloadFamilyReceipt.form = downloadFamilyReceiptForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
export const searchFamilies = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchFamilies.url(options),
    method: 'get',
})

searchFamilies.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/families',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
searchFamilies.url = (options?: RouteQueryOptions) => {
    return searchFamilies.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
searchFamilies.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: searchFamilies.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
searchFamilies.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: searchFamilies.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
    const searchFamiliesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: searchFamilies.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
        searchFamiliesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchFamilies.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::searchFamilies
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:883
 * @route '/api/v1/fees/ledger/families'
 */
        searchFamiliesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: searchFamilies.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    searchFamilies.form = searchFamiliesForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
export const getFamilyLedger = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getFamilyLedger.url(args, options),
    method: 'get',
})

getFamilyLedger.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/family/{studentId}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
getFamilyLedger.url = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { studentId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    studentId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        studentId: args.studentId,
                }

    return getFamilyLedger.definition.url
            .replace('{studentId}', parsedArgs.studentId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
getFamilyLedger.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getFamilyLedger.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
getFamilyLedger.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getFamilyLedger.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
    const getFamilyLedgerForm = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getFamilyLedger.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
        getFamilyLedgerForm.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getFamilyLedger.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getFamilyLedger
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:900
 * @route '/api/v1/fees/ledger/family/{studentId}'
 */
        getFamilyLedgerForm.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getFamilyLedger.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getFamilyLedger.form = getFamilyLedgerForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectFamily
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:925
 * @route '/api/v1/fees/ledger/family/collect'
 */
export const collectFamily = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collectFamily.url(options),
    method: 'post',
})

collectFamily.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/family/collect',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectFamily
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:925
 * @route '/api/v1/fees/ledger/family/collect'
 */
collectFamily.url = (options?: RouteQueryOptions) => {
    return collectFamily.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectFamily
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:925
 * @route '/api/v1/fees/ledger/family/collect'
 */
collectFamily.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collectFamily.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectFamily
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:925
 * @route '/api/v1/fees/ledger/family/collect'
 */
    const collectFamilyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: collectFamily.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectFamily
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:925
 * @route '/api/v1/fees/ledger/family/collect'
 */
        collectFamilyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: collectFamily.url(options),
            method: 'post',
        })
    
    collectFamily.form = collectFamilyForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
export const exportExcel = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportExcel.url(args, options),
    method: 'get',
})

exportExcel.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/student/{studentId}/export',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
exportExcel.url = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { studentId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    studentId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        studentId: args.studentId,
                }

    return exportExcel.definition.url
            .replace('{studentId}', parsedArgs.studentId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
exportExcel.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportExcel.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
exportExcel.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportExcel.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
    const exportExcelForm = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportExcel.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
        exportExcelForm.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportExcel.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::exportExcel
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:850
 * @route '/api/v1/fees/ledger/student/{studentId}/export'
 */
        exportExcelForm.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportExcel.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportExcel.form = exportExcelForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
export const getMatrix = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getMatrix.url(args, options),
    method: 'get',
})

getMatrix.definition = {
    methods: ["get","head"],
    url: '/api/v1/fees/ledger/student/{studentId}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
getMatrix.url = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { studentId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    studentId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        studentId: args.studentId,
                }

    return getMatrix.definition.url
            .replace('{studentId}', parsedArgs.studentId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
getMatrix.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getMatrix.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
getMatrix.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getMatrix.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
    const getMatrixForm = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getMatrix.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
        getMatrixForm.get = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getMatrix.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::getMatrix
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:42
 * @route '/api/v1/fees/ledger/student/{studentId}'
 */
        getMatrixForm.head = (args: { studentId: string | number } | [studentId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getMatrix.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getMatrix.form = getMatrixForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collect
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:157
 * @route '/api/v1/fees/ledger/collect'
 */
export const collect = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collect.url(options),
    method: 'post',
})

collect.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/collect',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collect
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:157
 * @route '/api/v1/fees/ledger/collect'
 */
collect.url = (options?: RouteQueryOptions) => {
    return collect.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collect
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:157
 * @route '/api/v1/fees/ledger/collect'
 */
collect.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collect.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collect
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:157
 * @route '/api/v1/fees/ledger/collect'
 */
    const collectForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: collect.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collect
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:157
 * @route '/api/v1/fees/ledger/collect'
 */
        collectForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: collect.url(options),
            method: 'post',
        })
    
    collect.form = collectForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectAdvance
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:693
 * @route '/api/v1/fees/ledger/collect-advance'
 */
export const collectAdvance = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collectAdvance.url(options),
    method: 'post',
})

collectAdvance.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/collect-advance',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectAdvance
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:693
 * @route '/api/v1/fees/ledger/collect-advance'
 */
collectAdvance.url = (options?: RouteQueryOptions) => {
    return collectAdvance.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectAdvance
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:693
 * @route '/api/v1/fees/ledger/collect-advance'
 */
collectAdvance.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: collectAdvance.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectAdvance
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:693
 * @route '/api/v1/fees/ledger/collect-advance'
 */
    const collectAdvanceForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: collectAdvance.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::collectAdvance
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:693
 * @route '/api/v1/fees/ledger/collect-advance'
 */
        collectAdvanceForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: collectAdvance.url(options),
            method: 'post',
        })
    
    collectAdvance.form = collectAdvanceForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::resendReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:341
 * @route '/api/v1/fees/ledger/resend-receipt'
 */
export const resendReceipt = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resendReceipt.url(options),
    method: 'post',
})

resendReceipt.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/resend-receipt',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::resendReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:341
 * @route '/api/v1/fees/ledger/resend-receipt'
 */
resendReceipt.url = (options?: RouteQueryOptions) => {
    return resendReceipt.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::resendReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:341
 * @route '/api/v1/fees/ledger/resend-receipt'
 */
resendReceipt.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resendReceipt.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::resendReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:341
 * @route '/api/v1/fees/ledger/resend-receipt'
 */
    const resendReceiptForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resendReceipt.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::resendReceipt
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:341
 * @route '/api/v1/fees/ledger/resend-receipt'
 */
        resendReceiptForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resendReceipt.url(options),
            method: 'post',
        })
    
    resendReceipt.form = resendReceiptForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::markAsPaid
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:548
 * @route '/api/v1/fees/ledger/mark-as-paid'
 */
export const markAsPaid = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markAsPaid.url(options),
    method: 'post',
})

markAsPaid.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/mark-as-paid',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::markAsPaid
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:548
 * @route '/api/v1/fees/ledger/mark-as-paid'
 */
markAsPaid.url = (options?: RouteQueryOptions) => {
    return markAsPaid.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::markAsPaid
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:548
 * @route '/api/v1/fees/ledger/mark-as-paid'
 */
markAsPaid.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markAsPaid.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::markAsPaid
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:548
 * @route '/api/v1/fees/ledger/mark-as-paid'
 */
    const markAsPaidForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: markAsPaid.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::markAsPaid
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:548
 * @route '/api/v1/fees/ledger/mark-as-paid'
 */
        markAsPaidForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: markAsPaid.url(options),
            method: 'post',
        })
    
    markAsPaid.form = markAsPaidForm
/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::revertPayment
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:378
 * @route '/api/v1/fees/ledger/revert-payment'
 */
export const revertPayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revertPayment.url(options),
    method: 'post',
})

revertPayment.definition = {
    methods: ["post"],
    url: '/api/v1/fees/ledger/revert-payment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::revertPayment
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:378
 * @route '/api/v1/fees/ledger/revert-payment'
 */
revertPayment.url = (options?: RouteQueryOptions) => {
    return revertPayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::revertPayment
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:378
 * @route '/api/v1/fees/ledger/revert-payment'
 */
revertPayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revertPayment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::revertPayment
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:378
 * @route '/api/v1/fees/ledger/revert-payment'
 */
    const revertPaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: revertPayment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Fees\StudentLedgerController::revertPayment
 * @see app/Http/Controllers/Api/V1/Fees/StudentLedgerController.php:378
 * @route '/api/v1/fees/ledger/revert-payment'
 */
        revertPaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: revertPayment.url(options),
            method: 'post',
        })
    
    revertPayment.form = revertPaymentForm
const StudentLedgerController = { downloadReceipt, downloadFamilyReceipt, searchFamilies, getFamilyLedger, collectFamily, exportExcel, getMatrix, collect, collectAdvance, resendReceipt, markAsPaid, revertPayment }

export default StudentLedgerController