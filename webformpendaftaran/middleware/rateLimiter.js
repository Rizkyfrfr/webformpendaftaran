/**
 * Rate Limiting Middleware
 * Protects against brute force attacks, spam, and DoS attacks
 * 
 * SECURITY LAYERS:
 * 1. Login rate limiting (prevents brute force password attacks)
 * 2. Registration rate limiting (prevents spam and database flooding)
 * 3. API rate limiting (prevents DoS attacks)
 * 4. IP-based tracking with automatic blocking
 */

const rateLimit = require('express-rate-limit');

/**
 * STRICT Login Rate Limiter
 * Prevents brute force password attacks on admin login
 * 
 * Limits: 5 attempts per 15 minutes per IP
 * After limit: 15 minute cooldown
 */
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    message: {
        success: false,
        message: 'Too many login attempts from this IP. Please try again after 15 minutes.'
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable `X-RateLimit-*` headers
    skipSuccessfulRequests: false, // Count successful requests
    skipFailedRequests: false, // Count failed requests
    handler: (req, res) => {
        console.warn(`[SECURITY] Brute force attempt detected from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Too many login attempts. Your IP has been temporarily blocked. Please try again after 15 minutes.',
            retryAfter: '15 minutes'
        });
    }
});

/**
 * Registration Rate Limiter
 * Prevents spam registrations and database flooding
 * 
 * Limits: 3 registrations per hour per IP
 * This prevents automated bots from flooding the database
 */
const registrationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 registrations
    message: {
        success: false,
        message: 'Too many registration attempts from this IP. Please try again after 1 hour.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    handler: (req, res) => {
        console.warn(`[SECURITY] Spam registration attempt detected from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'You have exceeded the registration limit. Please try again after 1 hour.',
            retryAfter: '1 hour'
        });
    }
});

/**
 * General API Rate Limiter
 * Prevents DoS attacks on API endpoints
 * 
 * Limits: 100 requests per 15 minutes per IP
 * Applies to all API routes
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests
    message: {
        success: false,
        message: 'Too many requests from this IP. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        console.warn(`[SECURITY] API rate limit exceeded from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Rate limit exceeded. Please slow down your requests.',
            retryAfter: '15 minutes'
        });
    }
});

/**
 * Strict Admin API Rate Limiter
 * Extra protection for admin operations
 * 
 * Limits: 50 requests per 15 minutes per IP
 */
const adminApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // 50 requests
    message: {
        success: false,
        message: 'Too many admin requests. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    handler: (req, res) => {
        console.warn(`[SECURITY] Admin API rate limit exceeded from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Admin rate limit exceeded. Please try again after 15 minutes.'
        });
    }
});

/**
 * File Upload Rate Limiter
 * Prevents file upload spam and storage exhaustion
 * 
 * Limits: 10 uploads per hour per IP
 */
const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 uploads
    message: {
        success: false,
        message: 'Too many file uploads. Please try again after 1 hour.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        console.warn(`[SECURITY] File upload spam detected from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Upload limit exceeded. Please try again later.'
        });
    }
});

/**
 * Password Change Rate Limiter
 * Prevents password change spam
 * 
 * Limits: 3 password changes per hour
 */
const passwordChangeLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 attempts
    message: {
        success: false,
        message: 'Too many password change attempts. Please try again after 1 hour.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        console.warn(`[SECURITY] Password change spam detected from IP: ${req.ip}`);
        res.status(429).json({
            success: false,
            message: 'Password change limit exceeded. Please try again later.'
        });
    }
});

/**
 * Custom rate limiter for specific routes
 * Can be configured per route as needed
 */
const createCustomLimiter = (windowMinutes, maxRequests, message) => {
    return rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        max: maxRequests,
        message: {
            success: false,
            message: message || 'Too many requests. Please try again later.'
        },
        standardHeaders: true,
        legacyHeaders: false
    });
};

module.exports = {
    loginLimiter,
    registrationLimiter,
    apiLimiter,
    adminApiLimiter,
    uploadLimiter,
    passwordChangeLimiter,
    createCustomLimiter
};
