/**
 * SIMPLE File Upload Middleware
 * NO ADVANCED SECURITY - JUST BASIC UPLOAD
 * Focus: Make it work first, security later
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directories exist
const uploadDirs = [
    './uploads',
    './uploads/photos',
    './uploads/student_ids',
    './uploads/payments',
    './uploads/hero_images',
    './uploads/logos'
];

uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Storage configuration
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
        } else if (file.fieldname === 'logo_image') {
            uploadPath += 'logos/';
        }
        
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uuid = uuidv4();
        const ext = path.extname(file.originalname).toLowerCase();
        const filename = `${uuid}${ext}`;
        cb(null, filename);
    }
});

// SIMPLE file filter - only check extension
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    // Allow PNG, JPG, JPEG, PDF
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.pdf'];
    
    if (!allowedExtensions.includes(ext)) {
        return cb(new Error('Only PNG, JPG, JPEG, and PDF files are allowed'), false);
    }
    
    cb(null, true);
};

// Multer configuration for regular files (2MB)
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB
    },
    fileFilter: fileFilter
});

// Multer configuration for hero images (15MB - SUPER HD quality images)
const uploadHero = multer({
    storage: storage,
    limits: {
        fileSize: 15 * 1024 * 1024 // 15MB for SUPER HD images
    },
    fileFilter: fileFilter
});

// Upload fields for participant registration
const uploadPesertaFields = upload.fields([
    { name: 'foto', maxCount: 1 },
    { name: 'kartu_pelajar', maxCount: 1 },
    { name: 'bukti_bayar', maxCount: 1 }
]);

// Upload single hero image
const uploadHeroImage = uploadHero.single('hero_image');

// Upload single logo image
const uploadLogoImage = uploadHero.single('logo_image');

// Add logging wrapper
const uploadHeroImageWithLogging = (req, res, next) => {
    console.log('========================================');
    console.log('🟡 uploadHeroImage middleware called');
    console.log('Content-Type:', req.headers['content-type']);
    console.log('========================================');
    
    uploadHeroImage(req, res, (err) => {
        if (err) {
            console.log('❌ Upload error:', err.message);
            return next(err);
        }
        console.log('✅ Upload successful');
        console.log('File:', req.file);
        next();
    });
};

// Simple error handler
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
                message: 'File size too large. Max 2MB for regular files, 15MB for hero images'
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
    uploadHeroImage: uploadHeroImageWithLogging,
    uploadLogoImage,
    handleUploadError
};
