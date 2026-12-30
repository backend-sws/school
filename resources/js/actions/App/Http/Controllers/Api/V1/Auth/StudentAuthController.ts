import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::findApplication
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:52
 * @route '/api/v1/student-auth/find-application'
 */
export const findApplication = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: findApplication.url(options),
    method: 'post',
})

findApplication.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/find-application',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::findApplication
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:52
 * @route '/api/v1/student-auth/find-application'
 */
findApplication.url = (options?: RouteQueryOptions) => {
    return findApplication.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::findApplication
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:52
 * @route '/api/v1/student-auth/find-application'
 */
findApplication.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: findApplication.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::findApplication
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:52
 * @route '/api/v1/student-auth/find-application'
 */
    const findApplicationForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: findApplication.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::findApplication
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:52
 * @route '/api/v1/student-auth/find-application'
 */
        findApplicationForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: findApplication.url(options),
            method: 'post',
        })
    
    findApplication.form = findApplicationForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::sendOtp
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:86
 * @route '/api/v1/student-auth/send-otp'
 */
export const sendOtp = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendOtp.url(options),
    method: 'post',
})

sendOtp.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/send-otp',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::sendOtp
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:86
 * @route '/api/v1/student-auth/send-otp'
 */
sendOtp.url = (options?: RouteQueryOptions) => {
    return sendOtp.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::sendOtp
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:86
 * @route '/api/v1/student-auth/send-otp'
 */
sendOtp.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendOtp.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::sendOtp
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:86
 * @route '/api/v1/student-auth/send-otp'
 */
    const sendOtpForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: sendOtp.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::sendOtp
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:86
 * @route '/api/v1/student-auth/send-otp'
 */
        sendOtpForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: sendOtp.url(options),
            method: 'post',
        })
    
    sendOtp.form = sendOtpForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::register
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:109
 * @route '/api/v1/student-auth/register'
 */
export const register = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register.url(options),
    method: 'post',
})

register.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/register',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::register
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:109
 * @route '/api/v1/student-auth/register'
 */
register.url = (options?: RouteQueryOptions) => {
    return register.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::register
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:109
 * @route '/api/v1/student-auth/register'
 */
register.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: register.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::register
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:109
 * @route '/api/v1/student-auth/register'
 */
    const registerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: register.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::register
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:109
 * @route '/api/v1/student-auth/register'
 */
        registerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: register.url(options),
            method: 'post',
        })
    
    register.form = registerForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::login
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:277
 * @route '/api/v1/student-auth/login'
 */
export const login = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login.url(options),
    method: 'post',
})

login.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::login
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:277
 * @route '/api/v1/student-auth/login'
 */
login.url = (options?: RouteQueryOptions) => {
    return login.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::login
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:277
 * @route '/api/v1/student-auth/login'
 */
login.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::login
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:277
 * @route '/api/v1/student-auth/login'
 */
    const loginForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: login.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::login
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:277
 * @route '/api/v1/student-auth/login'
 */
        loginForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: login.url(options),
            method: 'post',
        })
    
    login.form = loginForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::forgotPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:205
 * @route '/api/v1/student-auth/forgot-password'
 */
export const forgotPassword = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPassword.url(options),
    method: 'post',
})

forgotPassword.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/forgot-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::forgotPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:205
 * @route '/api/v1/student-auth/forgot-password'
 */
forgotPassword.url = (options?: RouteQueryOptions) => {
    return forgotPassword.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::forgotPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:205
 * @route '/api/v1/student-auth/forgot-password'
 */
forgotPassword.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: forgotPassword.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::forgotPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:205
 * @route '/api/v1/student-auth/forgot-password'
 */
    const forgotPasswordForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: forgotPassword.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::forgotPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:205
 * @route '/api/v1/student-auth/forgot-password'
 */
        forgotPasswordForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: forgotPassword.url(options),
            method: 'post',
        })
    
    forgotPassword.form = forgotPasswordForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::resetPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:228
 * @route '/api/v1/student-auth/reset-password'
 */
export const resetPassword = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPassword.url(options),
    method: 'post',
})

resetPassword.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/reset-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::resetPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:228
 * @route '/api/v1/student-auth/reset-password'
 */
resetPassword.url = (options?: RouteQueryOptions) => {
    return resetPassword.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::resetPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:228
 * @route '/api/v1/student-auth/reset-password'
 */
resetPassword.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetPassword.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::resetPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:228
 * @route '/api/v1/student-auth/reset-password'
 */
    const resetPasswordForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resetPassword.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::resetPassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:228
 * @route '/api/v1/student-auth/reset-password'
 */
        resetPasswordForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resetPassword.url(options),
            method: 'post',
        })
    
    resetPassword.form = resetPasswordForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::requestOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:330
 * @route '/api/v1/student-auth/request-otp-login'
 */
export const requestOtpLogin = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestOtpLogin.url(options),
    method: 'post',
})

requestOtpLogin.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/request-otp-login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::requestOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:330
 * @route '/api/v1/student-auth/request-otp-login'
 */
requestOtpLogin.url = (options?: RouteQueryOptions) => {
    return requestOtpLogin.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::requestOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:330
 * @route '/api/v1/student-auth/request-otp-login'
 */
requestOtpLogin.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestOtpLogin.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::requestOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:330
 * @route '/api/v1/student-auth/request-otp-login'
 */
    const requestOtpLoginForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: requestOtpLogin.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::requestOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:330
 * @route '/api/v1/student-auth/request-otp-login'
 */
        requestOtpLoginForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: requestOtpLogin.url(options),
            method: 'post',
        })
    
    requestOtpLogin.form = requestOtpLoginForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::verifyOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:369
 * @route '/api/v1/student-auth/verify-otp-login'
 */
export const verifyOtpLogin = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyOtpLogin.url(options),
    method: 'post',
})

verifyOtpLogin.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/verify-otp-login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::verifyOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:369
 * @route '/api/v1/student-auth/verify-otp-login'
 */
verifyOtpLogin.url = (options?: RouteQueryOptions) => {
    return verifyOtpLogin.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::verifyOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:369
 * @route '/api/v1/student-auth/verify-otp-login'
 */
verifyOtpLogin.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyOtpLogin.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::verifyOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:369
 * @route '/api/v1/student-auth/verify-otp-login'
 */
    const verifyOtpLoginForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verifyOtpLogin.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::verifyOtpLogin
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:369
 * @route '/api/v1/student-auth/verify-otp-login'
 */
        verifyOtpLoginForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verifyOtpLogin.url(options),
            method: 'post',
        })
    
    verifyOtpLogin.form = verifyOtpLoginForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::changePassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:425
 * @route '/api/v1/student-auth/change-password'
 */
export const changePassword = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changePassword.url(options),
    method: 'post',
})

changePassword.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/change-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::changePassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:425
 * @route '/api/v1/student-auth/change-password'
 */
changePassword.url = (options?: RouteQueryOptions) => {
    return changePassword.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::changePassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:425
 * @route '/api/v1/student-auth/change-password'
 */
changePassword.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changePassword.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::changePassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:425
 * @route '/api/v1/student-auth/change-password'
 */
    const changePasswordForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: changePassword.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::changePassword
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:425
 * @route '/api/v1/student-auth/change-password'
 */
        changePasswordForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: changePassword.url(options),
            method: 'post',
        })
    
    changePassword.form = changePasswordForm
/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::logout
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:463
 * @route '/api/v1/student-auth/logout'
 */
export const logout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

logout.definition = {
    methods: ["post"],
    url: '/api/v1/student-auth/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::logout
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:463
 * @route '/api/v1/student-auth/logout'
 */
logout.url = (options?: RouteQueryOptions) => {
    return logout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::logout
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:463
 * @route '/api/v1/student-auth/logout'
 */
logout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::logout
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:463
 * @route '/api/v1/student-auth/logout'
 */
    const logoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: logout.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\V1\Auth\StudentAuthController::logout
 * @see app/Http/Controllers/Api/V1/Auth/StudentAuthController.php:463
 * @route '/api/v1/student-auth/logout'
 */
        logoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: logout.url(options),
            method: 'post',
        })
    
    logout.form = logoutForm
const StudentAuthController = { findApplication, sendOtp, register, login, forgotPassword, resetPassword, requestOtpLogin, verifyOtpLogin, changePassword, logout }

export default StudentAuthController