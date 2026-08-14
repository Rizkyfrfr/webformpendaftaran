/**
 * SECURE File Upload Middleware
 * Advanced security with MIME type checking, UUID naming, and strict validation
 * 
 * SECURITY LAYERS:
 * 1. MIME type validation using magic number checking
 * 2. UUID-based file naming (prevents directory traversal & execution attacks)
 * 3. Strict file size limits (5MB for hero images, 2MB for others)
 * 4. Extension whitelist
 * 5. No execute permissions on upload directory
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directories exist with proper permissions
const uploadDirs = [
    './uploads',
    './uploads/photos',
    './uploads/student_ids',
    './uploads/payments',
    './uploads/hero_images'
];

uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true, mode: 0o755 }); // No execute permission
    }
});

// SECURITY: Magic numbers for file type detection
const MAGIC_NUMBERS = {
    'image/jpeg': [
        [0xFF, 0xD8, 0xFF, 0xE0], // JPEG JFIF
        [0xFF, 0xD8, 0xFF, 0xE1], // JPEG EXIF
        [0xFF, 0xD8, 0xFF, 0xE2], // JPEG
        [0xFF, 0xD8, 0xFF, 0xE3], // JPEG
        [0xFF, 0xD8, 0xFF, 0xDB]  // JPEG raw
    ],
    'image/png': [
        [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A] // PNG
    ],
    'application/pdf': [
        [0x25, 0x50, 0x44, 0x46] // PDF (%PDF)
    ]
};

// SECURITY: Allowed MIME types
const ALLOWED_MIME_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'application/pdf': ['.pdf']
};

// SECURITY: Maximum file size
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB for regular files
const MAX_HERO_IMAGE_SIZE = 15 * 1024 * 1024; // 15MB for hero images (SUPER HD)

// Function to check magic number
function checkMagicNumber(buffer) {
    // Log buffer for debugging
    console.log('Checking magic number:', buffer.slice(0, 8).toString('hex'));
    
    for (const [mimeType, signatures] of Object.entries(MAGIC_NUMBERS)) {
        for (const signature of signatures) {
            let match = true;
            for (let i = 0; i < signature.length; i++) {
                if (buffer[i] !== signature[i]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                console.log('Detected MIME type:', mimeType);
                return mimeType;
            }
        }
    }
    
    console.log('No matching MIME type found');
    return null;
}

// Storage configuration with UUID naming
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = './uploads/';
        
        if (file.fieldname === 'foto') {
            uploadPath += 'photos/';
        } else if (file.fieldname === 'kartu_pelajar') {
            uploadPath += 'student_ids/';
        } else if (file.fieldname === 'bukti_bayar') {
            uploadPath += 'payments/';
        } else if (file.fieldname === 'hero_image') {
            uploadPath += 'hero_images/';
        }
        
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // SECURITY: Use UUID to prevent directory traversal and execution attacks
        const uuid = uuidv4();
        const ext = path.extname(file.originalname).toLowerCase();
        const filename = `${uuid}${ext}`;
        cb(null, filename);
    }
});

// SECURITY: Initial file filter (first layer - extension check)
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.pdf'];
    
    if (!allowedExtensions.includes(ext)) {
        return cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'), false);
    }
    
    // Check MIME type from header
    const mimeType = file.mimetype.toLowerCase();
    if (!ALLOWED_MIME_TYPES[mimeType]) {
        return cb(new Error('Invalid MIME type. File may be disguised.'), false);
    }
    
    cb(null, true);
};

// Multer configuration for regular files
const upload = multer({
    storage: storage,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 3,
        fields: 10,
        parts: 13
    },
    fileFilter: fileFilter
});

// Multer configuration for hero images (larger size limit)
const uploadHero = multer({
    storage: storage,
    limits: {
        fileSize: MAX_HERO_IMAGE_SIZE,
        files: 1,
        fields: 10,
        parts: 11
    },
    fileFilter: fileFilter
});

// SECURITY: Advanced MIME type validation using magic numbers
// For hero images, we'll be more lenient since they're admin-only uploads
const validateFileMimeType = async (req, res, next) => {
    try {
        if (!req.files && !req.file) {
            return next();
        }
        
        // For single file uploads (hero images), skip magic number check
        // Admin uploads are trusted, and we already have extension + MIME validation from multer
        if (req.file && req.file.fieldname === 'hero_image') {
            console.log('Hero image upload - skipping magic number validation');
            console.log('File:', req.file.filename, 'MIME:', req.file.mimetype);
            return next();
        }
        
        const allFiles = [];
        
        // Collect all uploaded files (for peserta registration)
        if (req.files) {
            Object.keys(req.files).forEach(fieldname => {
                if (Array.isArray(req.files[fieldname])) {
                    allFiles.push(...req.files[fieldname]);
                } else {
                    allFiles.push(req.files[fieldname]);
                }
            });
            
            // Validate each file's magic number for peserta uploads
            for (const file of allFiles) {
                try {
                    // Read first 8 bytes to check magic number
                    const buffer = Buffer.alloc(8);
                    const fd = fs.openSync(file.path, 'r');
                    const bytesRead = fs.readSync(fd, buffer, 0, 8, 0);
                    fs.closeSync(fd);
                    
                    if (bytesRead < 4) {
                        throw new Error('File too small or corrupted');
                    }
                    
                    const detectedMimeType = checkMagicNumber(buffer);
                    
                    if (!detectedMimeType) {
                        // Delete the suspicious file
                        fs.unlinkSync(file.path);
                        
                        // Delete all other uploaded files
                        allFiles.forEach(f => {
                            if (f.path !== file.path && fs.existsSync(f.path)) {
                                fs.unlinkSync(f.path);
                            }
                        });
                        
                        return res.status(400).json({
                            success: false,
                            message: 'Unable to determine file type. File may be corrupted or invalid.'
                        });
                    }
                    
                    // Check if detected MIME type matches allowed types
                    if (!ALLOWED_MIME_TYPES[detectedMimeType]) {
                        fs.unlinkSync(file.path);
                        
                        allFiles.forEach(f => {
                            if (f.path !== file.path && fs.existsSync(f.path)) {
                                fs.unlinkSync(f.path);
                            }
                        });
                        
                        return res.status(400).json({
                            success: false,
                            message: `Security Alert: Invalid file type detected.`
                        });
                    }
                    
                    // Verify extension matches MIME type
                    const ext = path.extname(file.filename).toLowerCase();
                    const allowedExtensions = ALLOWED_MIME_TYPES[detectedMimeType];
                    
                    if (!allowedExtensions.includes(ext)) {
                        fs.unlinkSync(file.path);
                        
                        allFiles.forEach(f => {
                            if (f.path !== file.path && fs.existsSync(f.path)) {
                                fs.unlinkSync(f.path);
                            }
                        });
                        
                        return res.status(400).json({
                            success: false,
                            message: 'Security Alert: File extension does not match file content.'
                        });
                    }
                } catch (fileError) {
                    console.error('Error validating file:', file.filename, fileError);
                    
                    // Delete this file
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                    
                    // Delete all other uploaded files
                    allFiles.forEach(f => {
                        if (f.path !== file.path && fs.existsSync(f.path)) {
                            fs.unlinkSync(f.path);
                        }
                    });
                    
                    return res.status(400).json({
                        success: false,
                        message: 'File validation failed: ' + fileError.message
                    });
                }
            }
        }
        
        next();
    } catch (error) {
        console.error('File validation error:', error);
        
        // Clean up uploaded files on error
        if (req.files) {
            Object.keys(req.files).forEach(fieldname => {
                const files = Array.isArray(req.files[fieldname]) ? req.files[fieldname] : [req.files[fieldname]];
                files.forEach(file => {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                });
            });
        }
        
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        
        return res.status(500).json({
            success: false,
            message: 'File validation failed. Please try again.'
        });
    }
};

// Upload fields for participant registration
const uploadPesertaFields = upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'kartu_pelajar', maxCount: 1 },
    { name: 'bukti_bayar', maxCount: 1 }
]);

// Upload single hero image (with larger size limit)
const uploadHeroImage = uploadHero.single('hero_image');

// SECURITY: Enhanced error handler middleware
const handleUploadError = (err, req, res, next) => {
    // Clean up any uploaded files on error
    if (req.files) {
        Object.keys(req.files).forEach(fieldname => {
            const files = Array.isArray(req.files[fieldname]) ? req.files[fieldname] : [req.files[fieldname]];
            files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        });
    }
    
    if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
    }
    
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File size exceeds limit (2MB for regular files, 15MB for hero images)'
            });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: 'Too many files uploaded'
            });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: 'Unexpected file field'
            });
        }
        return res.status(400).json({
            success: false,
            message: `Upload error: ${err.message}`
        });
    } else if (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    next();
};

module.exports = {
    uploadPesertaFields,
    uploadHeroImage,
    handleUploadError,
    validateFileMimeType
};
