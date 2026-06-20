/**
 * Admin Routes
 * SIMPLIFIED - Basic security only
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const contentController = require('../controllers/contentController');
const panitiaController = require('../controllers/panitiaController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { uploadHeroImage, uploadLogoImage, handleUploadError } = require('../middleware/upload-simple');

// All admin routes require authentication
router.use(isAuthenticated);

// ========================================
// PARTICIPANT MANAGEMENT
// ========================================

// GET /api/admin/participants - Get all participants
router.get('/participants', adminController.getAllParticipants);

// GET /api/admin/participants/export/csv - Export to CSV (MUST BE BEFORE :id route)
router.get('/participants/export/csv', adminController.exportParticipants);

// GET /api/admin/participants/:id - Get participant detail
router.get('/participants/:id', adminController.getParticipantDetail);

// PUT /api/admin/participants/:id/verify - Verify participant
router.put('/participants/:id/verify', adminController.verifyParticipant);

// ========================================
// DASHBOARD
// ========================================

// GET /api/admin/dashboard/stats - Dashboard statistics
router.get('/dashboard/stats', adminController.getDashboardStats);

// ========================================
// HERO IMAGE MANAGEMENT
// ========================================

// GET /api/admin/hero-images - Get all hero images
router.get('/hero-images', adminController.getHeroImages);

// POST /api/admin/hero-images - Add hero image
router.post('/hero-images',
    (req, res, next) => {
        console.log('🔵 POST /api/admin/hero-images');
        next();
    },
    uploadHeroImage,
    (req, res, next) => {
        console.log('🟢 After upload, file:', req.file ? req.file.filename : 'NO FILE');
        next();
    },
    handleUploadError,
    adminController.addHeroImage
);

// PUT /api/admin/hero-images/:id - Update hero image
router.put('/hero-images/:id',
    uploadHeroImage,
    handleUploadError,
    adminController.updateHeroImage
);

// DELETE /api/admin/hero-images/:id - Delete hero image
router.delete('/hero-images/:id', adminController.deleteHeroImage);

// ========================================
// CONTENT MANAGEMENT (Admin only)
// ========================================

// GET /api/admin/content - Get all content
router.get('/content', isAdmin, contentController.getAllContent);

// GET /api/admin/content/:section - Get content by section
router.get('/content/:section', isAdmin, contentController.getContentBySection);

// PUT /api/admin/content/:id - Update content
router.put('/content/:id', isAdmin, contentController.updateContent);

// ========================================
// LOGO MANAGEMENT (Admin only)
// ========================================

// GET /api/admin/logos - Get all logos
router.get('/logos', isAdmin, contentController.getAllLogos);

// POST /api/admin/logos - Add logo
router.post('/logos',
    isAdmin,
    uploadLogoImage,
    handleUploadError,
    contentController.addLogo
);

// PUT /api/admin/logos/:id - Update logo
router.put('/logos/:id',
    isAdmin,
    uploadLogoImage,
    handleUploadError,
    contentController.updateLogo
);

// DELETE /api/admin/logos/:id - Delete logo
router.delete('/logos/:id', isAdmin, (req, res, next) => {
    console.log('DELETE /api/admin/logos/:id called');
    console.log('Params:', req.params);
    console.log('Session:', req.session);
    next();
}, contentController.deleteLogo);

// ========================================
// PANITIA MANAGEMENT (Admin only)
// ========================================

// GET /api/admin/panitia - Get all panitia
router.get('/panitia', isAdmin, panitiaController.getAllPanitia);

// POST /api/admin/panitia - Create panitia account
router.post('/panitia', isAdmin, panitiaController.createPanitia);

// PUT /api/admin/panitia/:id - Update panitia
router.put('/panitia/:id', isAdmin, panitiaController.updatePanitia);

// DELETE /api/admin/panitia/:id - Delete panitia
router.delete('/panitia/:id', isAdmin, panitiaController.deletePanitia);

// PUT /api/admin/panitia/:id/toggle - Toggle panitia status
router.put('/panitia/:id/toggle', isAdmin, panitiaController.togglePanitiaStatus);

module.exports = router;
