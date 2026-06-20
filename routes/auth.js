/**
 * Authentication Routes
 * SIMPLIFIED - No excessive rate limiting
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

// POST /api/auth/login - Admin login
router.post('/login', authController.login);

// POST /api/auth/logout - Admin logout
router.post('/logout', isAuthenticated, authController.logout);

// GET /api/auth/check - Check authentication status
router.get('/check', authController.checkAuth);

// POST /api/auth/change-password - Change password
router.post('/change-password', isAuthenticated, authController.changePassword);

module.exports = router;
