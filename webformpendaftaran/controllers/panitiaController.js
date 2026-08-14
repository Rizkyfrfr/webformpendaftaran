/**
 * Panitia Controller
 * Admin can create/manage panitia accounts
 * Panitia can only manage participants (verify/reject)
 */

const db = require('../config/database');
const bcrypt = require('bcrypt');

// ========================================
// ADMIN FUNCTIONS - Manage Panitia
// ========================================

/**
 * Get all panitia accounts
 * Only accessible by admin
 */
exports.getAllPanitia = async (req, res) => {
    try {
        const [panitia] = await db.query(`
            SELECT 
                p.id,
                p.username,
                p.email,
                p.nama_lengkap,
                p.no_hp,
                p.status,
                p.created_at,
                p.last_login,
                a.nama_lengkap as created_by_name
            FROM tbl_panitia p
            LEFT JOIN tbl_admin a ON p.created_by = a.id
            ORDER BY p.created_at DESC
        `);

        res.json({
            success: true,
            data: panitia
        });
    } catch (error) {
        console.error('Error fetching panitia:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal memuat data panitia'
        });
    }
};

/**
 * Create new panitia account
 * Only accessible by admin
 */
exports.createPanitia = async (req, res) => {
    try {
        const { username, password, email, nama_lengkap, no_hp } = req.body;
        const admin_id = req.session.adminId;

        // Validation
        if (!username || !password || !nama_lengkap) {
            return res.status(400).json({
                success: false,
                message: 'Username, password, dan nama lengkap wajib diisi'
            });
        }

        // Check if username already exists
        const [existing] = await db.query(
            'SELECT id FROM tbl_panitia WHERE username = ?',
            [username]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Username sudah digunakan'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert panitia
        const [result] = await db.query(
            `INSERT INTO tbl_panitia (username, password, email, nama_lengkap, no_hp, created_by)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [username, hashedPassword, email, nama_lengkap, no_hp, admin_id]
        );

        res.json({
            success: true,
            message: 'Akun panitia berhasil dibuat',
            data: {
                id: result.insertId,
                username,
                nama_lengkap
            }
        });
    } catch (error) {
        console.error('Error creating panitia:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal membuat akun panitia'
        });
    }
};

/**
 * Update panitia account
 * Only accessible by admin
 */
exports.updatePanitia = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, nama_lengkap, no_hp, status, password } = req.body;

        // Build update query dynamically
        let updateFields = [];
        let updateValues = [];

        if (email !== undefined) {
            updateFields.push('email = ?');
            updateValues.push(email);
        }
        if (nama_lengkap !== undefined) {
            updateFields.push('nama_lengkap = ?');
            updateValues.push(nama_lengkap);
        }
        if (no_hp !== undefined) {
            updateFields.push('no_hp = ?');
            updateValues.push(no_hp);
        }
        if (status !== undefined) {
            updateFields.push('status = ?');
            updateValues.push(status);
        }
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            updateFields.push('password = ?');
            updateValues.push(hashedPassword);
        }

        if (updateFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tidak ada data yang diupdate'
            });
        }

        updateValues.push(id);

        await db.query(
            `UPDATE tbl_panitia SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        res.json({
            success: true,
            message: 'Data panitia berhasil diupdate'
        });
    } catch (error) {
        console.error('Error updating panitia:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate data panitia'
        });
    }
};

/**
 * Delete panitia account
 * Only accessible by admin
 */
exports.deletePanitia = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query('DELETE FROM tbl_panitia WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Akun panitia berhasil dihapus'
        });
    } catch (error) {
        console.error('Error deleting panitia:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus akun panitia'
        });
    }
};

/**
 * Toggle panitia status (active/inactive)
 * Only accessible by admin
 */
exports.togglePanitiaStatus = async (req, res) => {
    try {
        const { id } = req.params;

        // Get current status
        const [panitia] = await db.query(
            'SELECT status FROM tbl_panitia WHERE id = ?',
            [id]
        );

        if (panitia.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Panitia tidak ditemukan'
            });
        }

        // Toggle status
        const newStatus = panitia[0].status === 'active' ? 'inactive' : 'active';

        await db.query(
            'UPDATE tbl_panitia SET status = ? WHERE id = ?',
            [newStatus, id]
        );

        res.json({
            success: true,
            message: `Status panitia berhasil diubah menjadi ${newStatus}`,
            data: { status: newStatus }
        });
    } catch (error) {
        console.error('Error toggling panitia status:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengubah status panitia'
        });
    }
};

// ========================================
// PANITIA FUNCTIONS - Manage Participants Only
// ========================================

/**
 * Panitia login
 */
exports.loginPanitia = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Get panitia by username
        const [panitia] = await db.query(
            'SELECT * FROM tbl_panitia WHERE username = ? AND status = "active"',
            [username]
        );

        if (panitia.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Username atau password salah'
            });
        }

        // Verify password
        const isValid = await bcrypt.compare(password, panitia[0].password);

        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: 'Username atau password salah'
            });
        }

        // Update last login
        await db.query(
            'UPDATE tbl_panitia SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
            [panitia[0].id]
        );

        // Set session
        req.session.panitiaId = panitia[0].id;
        req.session.username = panitia[0].username;
        req.session.namaLengkap = panitia[0].nama_lengkap;
        req.session.role = 'panitia';

        res.json({
            success: true,
            message: 'Login berhasil',
            data: {
                username: panitia[0].username,
                nama_lengkap: panitia[0].nama_lengkap,
                role: 'panitia'
            }
        });
    } catch (error) {
        console.error('Error panitia login:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal login'
        });
    }
};

/**
 * Panitia logout
 */
exports.logoutPanitia = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Gagal logout'
            });
        }
        res.json({
            success: true,
            message: 'Logout berhasil'
        });
    });
};

/**
 * Verify participant (panitia only)
 */
exports.verifyPeserta = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, alasan_penolakan } = req.body;
        const panitia_id = req.session.panitiaId;

        if (!['confirmed', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status tidak valid'
            });
        }

        if (status === 'rejected' && !alasan_penolakan) {
            return res.status(400).json({
                success: false,
                message: 'Alasan penolakan wajib diisi'
            });
        }

        await db.query(
            `UPDATE tbl_peserta 
             SET status = ?, 
                 verified_by_panitia = ?, 
                 verified_at = CURRENT_TIMESTAMP,
                 alasan_penolakan = ?
             WHERE id = ?`,
            [status, panitia_id, status === 'rejected' ? alasan_penolakan : null, id]
        );

        res.json({
            success: true,
            message: `Peserta berhasil ${status === 'confirmed' ? 'dikonfirmasi' : 'ditolak'}`
        });
    } catch (error) {
        console.error('Error verifying peserta:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal memverifikasi peserta'
        });
    }
};

module.exports = exports;
