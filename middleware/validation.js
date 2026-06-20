/**
 * Enhanced Input Validation Rules
 * Strict validation using express-validator
 * 
 * SECURITY LAYERS:
 * 1. Type validation (string, number, email, etc.)
 * 2. Length validation (min/max)
 * 3. Format validation (regex patterns)
 * 4. Sanitization (trim, escape, normalize)
 * 5. Custom validation logic
 */

const { body, param, query, validationResult } = require('express-validator');
const { escapeHtml } = require('./sanitize');

/**
 * Validation error handler
 * Returns formatted validation errors
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        const formattedErrors = errors.array().map(err => ({
            field: err.path || err.param,
            message: err.msg,
            value: err.value
        }));
        
        console.warn('[VALIDATION] Validation failed:', formattedErrors);
        
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: formattedErrors
        });
    }
    
    next();
};

/**
 * STRICT Registration Validation Rules
 * Validates and sanitizes all participant registration inputs
 */
const registrationValidation = [
    // Nama Lengkap
    body('nama_lengkap')
        .trim()
        .notEmpty().withMessage('Nama lengkap harus diisi')
        .isLength({ min: 3, max: 100 }).withMessage('Nama lengkap harus 3-100 karakter')
        .matches(/^[a-zA-Z\s.'-]+$/).withMessage('Nama hanya boleh mengandung huruf, spasi, titik, apostrof, dan tanda hubung')
        .customSanitizer(value => escapeHtml(value)),
    
    // NISN (10 digit angka)
    body('nisn')
        .trim()
        .notEmpty().withMessage('NISN harus diisi')
        .isLength({ min: 10, max: 10 }).withMessage('NISN harus 10 digit')
        .isNumeric().withMessage('NISN harus berupa angka')
        .matches(/^[0-9]{10}$/).withMessage('NISN harus 10 digit angka tanpa spasi atau karakter lain'),
    
    // Sekolah
    body('sekolah')
        .trim()
        .notEmpty().withMessage('Nama sekolah harus diisi')
        .isLength({ min: 3, max: 150 }).withMessage('Nama sekolah harus 3-150 karakter')
        .matches(/^[a-zA-Z0-9\s.'-]+$/).withMessage('Nama sekolah mengandung karakter tidak valid')
        .customSanitizer(value => escapeHtml(value)),
    
    // Email
    body('email')
        .trim()
        .notEmpty().withMessage('Email harus diisi')
        .isEmail().withMessage('Format email tidak valid')
        .normalizeEmail()
        .isLength({ max: 100 }).withMessage('Email terlalu panjang')
        .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/).withMessage('Format email tidak valid'),
    
    // Nomor WhatsApp
    body('no_wa')
        .trim()
        .notEmpty().withMessage('Nomor WhatsApp harus diisi')
        .matches(/^(\+62|62|0)[0-9]{9,12}$/).withMessage('Format nomor WhatsApp tidak valid (contoh: 081234567890)')
        .isLength({ min: 10, max: 15 }).withMessage('Nomor WhatsApp harus 10-15 digit'),
    
    // Kategori
    body('kategori')
        .trim()
        .notEmpty().withMessage('Kategori harus dipilih')
        .isIn(['SD', 'SMP', 'SMA']).withMessage('Kategori tidak valid (harus SD, SMP, atau SMA)')
];

/**
 * Login Validation Rules
 * Validates admin login credentials
 */
const loginValidation = [
    body('username')
        .trim()
        .notEmpty().withMessage('Username harus diisi')
        .isLength({ min: 3, max: 50 }).withMessage('Username harus 3-50 karakter'),
    
    body('password')
        .notEmpty().withMessage('Password harus diisi')
        .isLength({ min: 3, max: 100 }).withMessage('Password harus 3-100 karakter')
];

/**
 * Password Change Validation Rules
 */
const passwordChangeValidation = [
    body('currentPassword')
        .notEmpty().withMessage('Password saat ini harus diisi')
        .isLength({ min: 6, max: 100 }).withMessage('Password tidak valid'),
    
    body('newPassword')
        .notEmpty().withMessage('Password baru harus diisi')
        .isLength({ min: 6, max: 100 }).withMessage('Password baru harus 6-100 karakter')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password harus mengandung huruf besar, huruf kecil, dan angka')
        .custom((value, { req }) => {
            if (value === req.body.currentPassword) {
                throw new Error('Password baru harus berbeda dari password lama');
            }
            return true;
        }),
    
    body('confirmPassword')
        .notEmpty().withMessage('Konfirmasi password harus diisi')
        .custom((value, { req }) => {
            if (value !== req.body.newPassword) {
                throw new Error('Konfirmasi password tidak cocok');
            }
            return true;
        })
];

/**
 * Participant ID Validation
 */
const participantIdValidation = [
    param('id')
        .isInt({ min: 1 }).withMessage('ID peserta tidak valid')
        .toInt()
];

/**
 * Verification Validation Rules
 */
const verificationValidation = [
    body('status')
        .trim()
        .notEmpty().withMessage('Status harus diisi')
        .isIn(['confirmed', 'rejected']).withMessage('Status harus "confirmed" atau "rejected"'),
    
    body('alasan_penolakan')
        .optional()
        .trim()
        .isLength({ min: 10, max: 500 }).withMessage('Alasan penolakan harus 10-500 karakter')
        .customSanitizer(value => escapeHtml(value))
        .custom((value, { req }) => {
            if (req.body.status === 'rejected' && (!value || value.trim() === '')) {
                throw new Error('Alasan penolakan harus diisi untuk status rejected');
            }
            return true;
        })
];

/**
 * Hero Image Validation Rules
 */
const heroImageValidation = [
    body('judul')
        .trim()
        .notEmpty().withMessage('Judul harus diisi')
        .isLength({ min: 3, max: 200 }).withMessage('Judul harus 3-200 karakter')
        .customSanitizer(value => escapeHtml(value)),
    
    body('deskripsi')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Deskripsi maksimal 500 karakter')
        .customSanitizer(value => escapeHtml(value)),
    
    body('urutan')
        .optional()
        .isInt({ min: 0, max: 100 }).withMessage('Urutan harus angka 0-100')
        .toInt()
];

/**
 * Query Parameter Validation
 */
const queryValidation = {
    kategori: query('kategori')
        .optional()
        .trim()
        .isIn(['SD', 'SMP', 'SMA']).withMessage('Kategori tidak valid'),
    
    status: query('status')
        .optional()
        .trim()
        .isIn(['pending', 'confirmed', 'rejected']).withMessage('Status tidak valid'),
    
    search: query('search')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('Search query terlalu panjang')
        .customSanitizer(value => escapeHtml(value))
};

/**
 * Sanitize request body
 * Additional layer of sanitization
 */
const sanitizeRequestBody = (req, res, next) => {
    if (req.body) {
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                // Remove null bytes
                req.body[key] = req.body[key].replace(/\0/g, '');
                
                // Remove control characters
                req.body[key] = req.body[key].replace(/[\x00-\x1F\x7F]/g, '');
            }
        });
    }
    next();
};

module.exports = {
    handleValidationErrors,
    registrationValidation,
    loginValidation,
    passwordChangeValidation,
    participantIdValidation,
    verificationValidation,
    heroImageValidation,
    queryValidation,
    sanitizeRequestBody
};
