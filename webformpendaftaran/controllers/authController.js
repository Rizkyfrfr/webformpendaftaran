/**
 * Authentication Controller
 * Handles admin login/logout
 */

const bcrypt = require('bcrypt');
const db = require('../config/database');

// Admin Login
const login = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        
        console.log('[LOGIN] Attempt:', { username, role, passwordLength: password?.length });
        
        // Validation
        if (!username || !password) {
            console.log('[LOGIN] Missing credentials');
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }
        
        // Determine which table to query based on role
        const isAdminLogin = !role || role === 'admin';
        const tableName = isAdminLogin ? 'tbl_admin' : 'tbl_panitia';
        const roleType = isAdminLogin ? 'admin' : 'panitia';
        
        console.log('[LOGIN] Querying', tableName, 'for username:', username);
        
        // Find user by username
        const [rows] = await db.query(
            `SELECT * FROM ${tableName} WHERE username = ?`,
            [username]
        );
        
        console.log('[LOGIN] Query result:', rows.length > 0 ? 'User found' : 'User not found');
        
        if (rows.length === 0) {
            console.log('[LOGIN] User not found');
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }
        
        const user = rows[0];
        
        // Check if panitia is active
        if (!isAdminLogin && user.status !== 'active') {
            console.log('[LOGIN] Panitia account is inactive');
            return res.status(401).json({
                success: false,
                message: 'Akun panitia tidak aktif. Hubungi admin.'
            });
        }
        
        console.log('[LOGIN] User data:', { id: user.id, username: user.username, hasPassword: !!user.password });
        
        // Verify password
        console.log('[LOGIN] Verifying password...');
        const isPasswordValid = await bcrypt.compare(password, user.password);
        console.log('[LOGIN] Password valid:', isPasswordValid);
        
        if (!isPasswordValid) {
            console.log('[LOGIN] Invalid password');
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }
        
        // Update last login
        await db.query(
            `UPDATE ${tableName} SET last_login = CURRENT_TIMESTAMP WHERE id = ?`,
            [user.id]
        );
        
        // Set session
        req.session.adminId = user.id;
        req.session.username = user.username;
        req.session.namaLengkap = user.nama_lengkap;
        req.session.role = roleType;
        
        console.log('[LOGIN] Success! Session:', { adminId: user.id, username: user.username, role: roleType });
        
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                username: user.username,
                nama_lengkap: user.nama_lengkap,
                role: roleType
            }
        });
        
    } catch (error) {
        console.error('[LOGIN] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Admin Logout
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
        res.json({
            success: true,
            message: 'Logout successful'
        });
    });
};

// Check Auth Status
const checkAuth = (req, res) => {
    if (req.session && req.session.adminId) {
        res.json({
            success: true,
            authenticated: true,
            data: {
                username: req.session.username,
                nama_lengkap: req.session.namaLengkap,
                role: req.session.role || 'admin'
            }
        });
    } else {
        res.json({
            success: true,
            authenticated: false
        });
    }
};

// Change Password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const adminId = req.session.adminId;
        
        // Validation
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }
        
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters'
            });
        }
        
        // Get current admin data
        const [rows] = await db.query(
            'SELECT password FROM tbl_admin WHERE id = ?',
            [adminId]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }
        
        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, rows[0].password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }
        
        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Update password
        await db.query(
            'UPDATE tbl_admin SET password = ? WHERE id = ?',
            [hashedPassword, adminId]
        );
        
        res.json({
            success: true,
            message: 'Password changed successfully'
        });
        
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    login,
    logout,
    checkAuth,
    changePassword
};
