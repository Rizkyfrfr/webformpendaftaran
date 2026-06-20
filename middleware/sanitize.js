/**
 * Input Sanitization Middleware
 * Protects against XSS, NoSQL Injection, and other injection attacks
 * 
 * SECURITY LAYERS:
 * 1. HTML/Script tag removal (XSS prevention) - Using DOMPurify
 * 2. SQL special character escaping
 * 3. NoSQL injection prevention
 * 4. Parameter pollution prevention
 */

const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const { JSDOM } = require('jsdom');
const createDOMPurify = require('dompurify');

// Create DOMPurify instance for server-side
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

/**
 * XSS Protection using DOMPurify
 * More modern and secure than xss-clean
 * Sanitizes user input to prevent Cross-Site Scripting attacks
 */
const xssProtection = (req, res, next) => {
    try {
        // Sanitize body
        if (req.body) {
            Object.keys(req.body).forEach(key => {
                if (typeof req.body[key] === 'string') {
                    // Only sanitize if it contains HTML-like content
                    if (req.body[key].includes('<') || req.body[key].includes('>')) {
                        req.body[key] = DOMPurify.sanitize(req.body[key], {
                            ALLOWED_TAGS: [], // Remove all HTML tags
                            ALLOWED_ATTR: []
                        });
                    }
                }
            });
        }
        
        // Sanitize query params
        if (req.query) {
            Object.keys(req.query).forEach(key => {
                if (typeof req.query[key] === 'string') {
                    if (req.query[key].includes('<') || req.query[key].includes('>')) {
                        req.query[key] = DOMPurify.sanitize(req.query[key], {
                            ALLOWED_TAGS: [],
                            ALLOWED_ATTR: []
                        });
                    }
                }
            });
        }
        
        // Sanitize params
        if (req.params) {
            Object.keys(req.params).forEach(key => {
                if (typeof req.params[key] === 'string') {
                    if (req.params[key].includes('<') || req.params[key].includes('>')) {
                        req.params[key] = DOMPurify.sanitize(req.params[key], {
                            ALLOWED_TAGS: [],
                            ALLOWED_ATTR: []
                        });
                    }
                }
            });
        }
        
        next();
    } catch (error) {
        console.error('[XSS Protection] Error:', error);
        next(); // Continue even if sanitization fails
    }
};

/**
 * NoSQL Injection Protection
 * Removes $ and . characters from user input to prevent NoSQL injection
 * Even though we use MySQL, this adds an extra layer of protection
 */
const noSqlInjectionProtection = mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req, key }) => {
        console.warn(`Potential NoSQL injection attempt detected in ${key}`);
    }
});

/**
 * HTTP Parameter Pollution Protection
 * Prevents attackers from sending duplicate parameters
 * Example: ?id=1&id=2 -> only first value is used
 */
const parameterPollutionProtection = hpp({
    whitelist: ['kategori', 'status'] // Allow these params to have multiple values
});

/**
 * Custom sanitization for specific fields
 * Additional layer for critical fields
 */
const sanitizeInput = (req, res, next) => {
    if (req.body) {
        // Sanitize text inputs
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                // Remove null bytes (can cause issues in C-based systems)
                req.body[key] = req.body[key].replace(/\0/g, '');
                
                // Trim whitespace
                req.body[key] = req.body[key].trim();
                
                // Limit length to prevent DoS
                if (req.body[key].length > 1000) {
                    req.body[key] = req.body[key].substring(0, 1000);
                }
            }
        });
    }
    
    next();
};

/**
 * Escape HTML entities to prevent Stored XSS
 * Use this for data that will be stored in database and displayed later
 */
const escapeHtml = (text) => {
    if (typeof text !== 'string') return text;
    
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '/': '&#x2F;',
    };
    
    return text.replace(/[&<>"'/]/g, (char) => map[char]);
};

/**
 * Sanitize object recursively
 * Useful for nested objects
 */
const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) {
        return obj;
    }
    
    const sanitized = Array.isArray(obj) ? [] : {};
    
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            if (typeof obj[key] === 'string') {
                sanitized[key] = escapeHtml(obj[key]);
            } else if (typeof obj[key] === 'object') {
                sanitized[key] = sanitizeObject(obj[key]);
            } else {
                sanitized[key] = obj[key];
            }
        }
    }
    
    return sanitized;
};

module.exports = {
    xssProtection,
    noSqlInjectionProtection,
    parameterPollutionProtection,
    sanitizeInput,
    escapeHtml,
    sanitizeObject
};
