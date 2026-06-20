/**
 * Content Controller
 * Handles homepage content and logo management
 */

const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// ========================================
// HOMEPAGE CONTENT MANAGEMENT
// ========================================

/**
 * Get all homepage content
 */
exports.getAllContent = async (req, res) => {
    try {
        const [content] = await db.query(`
            SELECT * FROM tbl_konten_homepage
            ORDER BY section ASC
        `);

        res.json({
            success: true,
            data: content
        });
    } catch (error) {
        console.error('Error fetching content:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal memuat konten'
        });
    }
};

/**
 * Get content by section
 */
exports.getContentBySection = async (req, res) => {
    try {
        const { section } = req.params;

        const [content] = await db.query(
            'SELECT * FROM tbl_konten_homepage WHERE section = ?',
            [section]
        );

        if (content.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Konten tidak ditemukan'
            });
        }

        res.json({
            success: true,
            data: content[0]
        });
    } catch (error) {
        console.error('Error fetching content by section:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal memuat konten'
        });
    }
};

/**
 * Update content
 */
exports.updateContent = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul, subjudul, deskripsi, konten_json, aktif } = req.body;
        const admin_id = req.session.adminId;

        // Build update query dynamically
        let updateFields = [];
        let updateValues = [];

        if (judul !== undefined) {
            updateFields.push('judul = ?');
            updateValues.push(judul);
        }
        if (subjudul !== undefined) {
            updateFields.push('subjudul = ?');
            updateValues.push(subjudul);
        }
        if (deskripsi !== undefined) {
            updateFields.push('deskripsi = ?');
            updateValues.push(deskripsi);
        }
        if (konten_json !== undefined) {
            updateFields.push('konten_json = ?');
            updateValues.push(JSON.stringify(konten_json));
        }
        if (aktif !== undefined) {
            updateFields.push('aktif = ?');
            updateValues.push(aktif);
        }

        updateFields.push('updated_by = ?');
        updateValues.push(admin_id);

        if (updateFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tidak ada data yang diupdate'
            });
        }

        updateValues.push(id);

        await db.query(
            `UPDATE tbl_konten_homepage SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        res.json({
            success: true,
            message: 'Konten berhasil diupdate'
        });
    } catch (error) {
        console.error('Error updating content:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate konten'
        });
    }
};

// ========================================
// LOGO MANAGEMENT
// ========================================

/**
 * Get all logos
 */
exports.getAllLogos = async (req, res) => {
    try {
        const [logos] = await db.query(`
            SELECT 
                l.*,
                a.nama_lengkap as uploaded_by_name
            FROM tbl_logo l
            LEFT JOIN tbl_admin a ON l.uploaded_by = a.id
            ORDER BY l.tipe ASC, l.created_at DESC
        `);

        res.json({
            success: true,
            data: logos
        });
    } catch (error) {
        console.error('Error fetching logos:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal memuat logo'
        });
    }
};

/**
 * Add new logo
 */
exports.addLogo = async (req, res) => {
    try {
        const { nama, deskripsi, tipe } = req.body;
        const admin_id = req.session.adminId;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'File logo harus diupload'
            });
        }

        if (!['unpatti', 'fst'].includes(tipe)) {
            return res.status(400).json({
                success: false,
                message: 'Tipe logo tidak valid (unpatti/fst)'
            });
        }

        const logoPath = '/uploads/logos/' + req.file.filename;

        const [result] = await db.query(
            `INSERT INTO tbl_logo (nama, deskripsi, logo_path, tipe, aktif, uploaded_by)
             VALUES (?, ?, ?, ?, TRUE, ?)`,
            [nama, deskripsi, logoPath, tipe, admin_id]
        );

        res.status(201).json({
            success: true,
            message: 'Logo berhasil ditambahkan',
            data: {
                id: result.insertId,
                nama,
                logo_path: logoPath
            }
        });
    } catch (error) {
        console.error('Error adding logo:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menambahkan logo'
        });
    }
};

/**
 * Update logo
 */
exports.updateLogo = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, deskripsi, tipe, aktif } = req.body;

        // Check if logo exists
        const [existing] = await db.query(
            'SELECT logo_path FROM tbl_logo WHERE id = ?',
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Logo tidak ditemukan'
            });
        }

        let logoPath = existing[0].logo_path;

        // If new file uploaded, delete old file and use new one
        if (req.file) {
            // Delete old file
            const oldFilePath = path.join(__dirname, '..', 'public', existing[0].logo_path);
            if (fs.existsSync(oldFilePath)) {
                fs.unlinkSync(oldFilePath);
            }

            logoPath = '/uploads/logos/' + req.file.filename;
        }

        // Build update query
        let updateFields = [];
        let updateValues = [];

        if (nama !== undefined) {
            updateFields.push('nama = ?');
            updateValues.push(nama);
        }
        if (deskripsi !== undefined) {
            updateFields.push('deskripsi = ?');
            updateValues.push(deskripsi);
        }
        if (tipe !== undefined) {
            updateFields.push('tipe = ?');
            updateValues.push(tipe);
        }
        if (aktif !== undefined) {
            updateFields.push('aktif = ?');
            updateValues.push(aktif === 'true' || aktif === true);
        }
        if (req.file) {
            updateFields.push('logo_path = ?');
            updateValues.push(logoPath);
        }

        if (updateFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Tidak ada data yang diupdate'
            });
        }

        updateValues.push(id);

        await db.query(
            `UPDATE tbl_logo SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        res.json({
            success: true,
            message: 'Logo berhasil diupdate'
        });
    } catch (error) {
        console.error('Error updating logo:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengupdate logo'
        });
    }
};

/**
 * Delete logo
 */
exports.deleteLogo = async (req, res) => {
    try {
        const { id } = req.params;

        // Get logo path
        const [rows] = await db.query(
            'SELECT logo_path FROM tbl_logo WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Logo tidak ditemukan'
            });
        }

        // Delete file from filesystem
        const filePath = path.join(__dirname, '..', 'public', rows[0].logo_path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        await db.query('DELETE FROM tbl_logo WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Logo berhasil dihapus'
        });
    } catch (error) {
        console.error('Error deleting logo:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal menghapus logo'
        });
    }
};

module.exports = exports;
