import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
export const myAttendance = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myAttendance.url(options),
    method: 'get',
})

myAttendance.definition = {
    methods: ["get","head"],
    url: '/staff/my-attendance',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
myAttendance.url = (options?: RouteQueryOptions) => {
    return myAttendance.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
myAttendance.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myAttendance.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
myAttendance.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: myAttendance.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
    const myAttendanceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: myAttendance.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
        myAttendanceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: myAttendance.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:195
 * @route '/staff/my-attendance'
 */
        myAttendanceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: myAttendance.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    myAttendance.form = myAttendanceForm
const staff = {
    myAttendance: Object.assign(myAttendance, myAttendance),
}

export default staff