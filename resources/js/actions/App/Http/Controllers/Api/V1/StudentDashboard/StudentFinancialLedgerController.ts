import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/student/financial-ledger',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::index
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:32
 * @route '/api/v1/student/financial-ledger'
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
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
 */
export const downloadReceipt = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadReceipt.url(args, options),
    method: 'get',
})

downloadReceipt.definition = {
    methods: ["get","head"],
    url: '/api/v1/student/financial-ledger/receipt/{payment}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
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
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
 */
downloadReceipt.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: downloadReceipt.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
 */
downloadReceipt.head = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: downloadReceipt.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
 */
    const downloadReceiptForm = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: downloadReceipt.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
 */
        downloadReceiptForm.get = (args: { payment: string | number | { id: string | number } } | [payment: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: downloadReceipt.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::downloadReceipt
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:141
 * @route '/api/v1/student/financial-ledger/receipt/{payment}'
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
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
export const familyLedger = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: familyLedger.url(options),
    method: 'get',
})

familyLedger.definition = {
    methods: ["get","head"],
    url: '/api/v1/student/family-ledger',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
familyLedger.url = (options?: RouteQueryOptions) => {
    return familyLedger.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
familyLedger.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: familyLedger.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
familyLedger.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: familyLedger.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
    const familyLedgerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: familyLedger.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
        familyLedgerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: familyLedger.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::familyLedger
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:177
 * @route '/api/v1/student/family-ledger'
 */
        familyLedgerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: familyLedger.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    familyLedger.form = familyLedgerForm
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::createFamilyOrder
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:221
 * @route '/api/v1/student/family-ledger/create-order'
 */
export const createFamilyOrder = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createFamilyOrder.url(options),
    method: 'post',
})

createFamilyOrder.definition = {
    methods: ["post"],
    url: '/api/v1/student/family-ledger/create-order',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::createFamilyOrder
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:221
 * @route '/api/v1/student/family-ledger/create-order'
 */
createFamilyOrder.url = (options?: RouteQueryOptions) => {
    return createFamilyOrder.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::createFamilyOrder
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:221
 * @route '/api/v1/student/family-ledger/create-order'
 */
createFamilyOrder.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: createFamilyOrder.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::createFamilyOrder
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:221
 * @route '/api/v1/student/family-ledger/create-order'
 */
    const createFamilyOrderForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: createFamilyOrder.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::createFamilyOrder
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:221
 * @route '/api/v1/student/family-ledger/create-order'
 */
        createFamilyOrderForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: createFamilyOrder.url(options),
            method: 'post',
        })
    
    createFamilyOrder.form = createFamilyOrderForm
/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::verifyFamilyPayment
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:356
 * @route '/api/v1/student/family-ledger/verify-payment'
 */
export const verifyFamilyPayment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyFamilyPayment.url(options),
    method: 'post',
})

verifyFamilyPayment.definition = {
    methods: ["post"],
    url: '/api/v1/student/family-ledger/verify-payment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::verifyFamilyPayment
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:356
 * @route '/api/v1/student/family-ledger/verify-payment'
 */
verifyFamilyPayment.url = (options?: RouteQueryOptions) => {
    return verifyFamilyPayment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::verifyFamilyPayment
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:356
 * @route '/api/v1/student/family-ledger/verify-payment'
 */
verifyFamilyPayment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyFamilyPayment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::verifyFamilyPayment
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:356
 * @route '/api/v1/student/family-ledger/verify-payment'
 */
    const verifyFamilyPaymentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verifyFamilyPayment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\StudentDashboard\StudentFinancialLedgerController::verifyFamilyPayment
 * @see app/Http/Controllers/Api/V1/StudentDashboard/StudentFinancialLedgerController.php:356
 * @route '/api/v1/student/family-ledger/verify-payment'
 */
        verifyFamilyPaymentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verifyFamilyPayment.url(options),
            method: 'post',
        })
    
    verifyFamilyPayment.form = verifyFamilyPaymentForm
const StudentFinancialLedgerController = { index, downloadReceipt, familyLedger, createFamilyOrder, verifyFamilyPayment }

export default StudentFinancialLedgerController