/**
 * Authentication Middleware
 * Protects admin routes with role-based access
 */

const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.adminId) {
        return next();
    }
    
    // For API requests, return JSON error
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized. Please login first.',
            authenticated: false
        });
    }
    
    // For page requests, redirect to login
    return res.redirect('/admin/login');
};

const isNotAuthenticated = (req, res, next) => {
    if (req.session && req.session.adminId) {
        return res.redirect('/admin/dashboard');
    }
    next();
};

// Check if user is admin (not panitia)
const isAdmin = (req, res, next) => {
    console.log('[isAdmin] Checking admin access:', {
        hasSession: !!req.session,
        adminId: req.session?.adminId,
        role: req.session?.role
    });
    
    if (req.session && req.session.adminId && req.session.role === 'admin') {
        return next();
    }
    
    return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin access only.',
        authenticated: true,
        authorized: false
    });
};

// Check if user is admin or panitia
const isAdminOrPanitia = (req, res, next) => {
    if (req.session && req.session.adminId && (req.session.role === 'admin' || req.session.role === 'panitia')) {
        return next();
    }
    
    return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin or Panitia access only.',
        authenticated: true,
        authorized: false
    });
};

module.exports = {
    isAuthenticated,
    isNotAuthenticated,
    isAdmin,
    isAdminOrPanitia
};
