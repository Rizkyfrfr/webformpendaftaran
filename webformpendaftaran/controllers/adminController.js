/**
 * Admin Controller
 * Handles admin operations: verification, content management, export
 */

const db = require('../config/database');
const fs = require('fs');
const path = require('path');
const { Parser } = require('json2csv');

// Get all participants (admin view)
const getAllParticipants = async (req, res) => {
    try {
        const { status, kategori, search } = req.query;
        
        let query = `
            SELECT 
                p.*,
                a.username as verified_by_username
            FROM tbl_peserta p
            LEFT JOIN tbl_admin a ON p.verified_by = a.id
            WHERE 1=1
        `;
        const params = [];
        
        // Filter by status
        if (status && ['pending', 'confirmed', 'rejected'].includes(status)) {
            query += ' AND p.status = ?';
            params.push(status);
        }
        
        // Filter by category
        if (kategori && ['SD', 'SMP', 'SMA'].includes(kategori)) {
            query += ' AND p.kategori = ?';
            params.push(kategori);
        }
        
        // Search
        if (search && search.trim() !== '') {
            query += ' AND (p.nama_lengkap LIKE ? OR p.sekolah LIKE ? OR p.nisn LIKE ?)';
            const searchTerm = `%${search.trim()}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }
        
        query += ' ORDER BY p.created_at DESC';
        
        const [rows] = await db.query(query, params);
        
        res.json({
            success: true,
            data: rows,
            count: rows.length
        });
        
    } catch (error) {
        console.error('Get all participants error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil data peserta'
        });
    }
};

// Get single participant detail
const getParticipantDetail = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [rows] = await db.query(
            `SELECT 
                p.*,
                a.username as verified_by_username,
                a.nama_lengkap as verified_by_name
            FROM tbl_peserta p
            LEFT JOIN tbl_admin a ON p.verified_by = a.id
            WHERE p.id = ?`,
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Peserta tidak ditemukan'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
        
    } catch (error) {
        console.error('Get participant detail error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil detail peserta'
        });
    }
};

// Verify participant (accept/reject)
const verifyParticipant = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, alasan_penolakan } = req.body;
        const adminId = req.session.adminId;
        
        // Validation
        if (!['confirmed', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status harus "confirmed" atau "rejected"'
            });
        }
        
        if (status === 'rejected' && (!alasan_penolakan || alasan_penolakan.trim() === '')) {
            return res.status(400).json({
                success: false,
                message: 'Alasan penolakan harus diisi'
            });
        }
        
        // Check if participant exists
        const [existing] = await db.query(
            'SELECT id FROM tbl_peserta WHERE id = ?',
            [id]
        );
        
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Peserta tidak ditemukan'
            });
        }
        
        // Update status using stored procedure
        await db.query(
            'CALL sp_verify_peserta(?, ?, ?, ?)',
            [id, adminId, status, alasan_penolakan || null]
        );
        
        res.json({
            success: true,
            message: status === 'confirmed' ? 'Peserta berhasil diterima' : 'Peserta berhasil ditolak'
        });
        
    } catch (error) {
        console.error('Verify participant error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat memverifikasi peserta'
        });
    }
};

// Export participants to CSV
const exportParticipants = async (req, res) => {
    try {
        const { status, kategori } = req.query;
        
        let query = 'SELECT * FROM tbl_peserta WHERE 1=1';
        const params = [];
        
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }
        
        if (kategori) {
            query += ' AND kategori = ?';
            params.push(kategori);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const [rows] = await db.query(query, params);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Tidak ada data untuk diekspor'
            });
        }
        
        // Define CSV fields
        const fields = [
            { label: 'ID', value: 'id' },
            { label: 'Nama Lengkap', value: 'nama_lengkap' },
            { label: 'NISN', value: 'nisn' },
            { label: 'Sekolah', value: 'sekolah' },
            { label: 'Email', value: 'email' },
            { label: 'No. WhatsApp', value: 'no_wa' },
            { label: 'Kategori', value: 'kategori' },
            { label: 'Status', value: 'status' },
            { label: 'Alasan Penolakan', value: 'alasan_penolakan' },
            { label: 'Tanggal Daftar', value: 'created_at' }
        ];
        
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(rows);
        
        // Set headers for file download
        const filename = `peserta_olimpiade_${Date.now()}.csv`;
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        
        res.send('\uFEFF' + csv); // Add BOM for Excel UTF-8 support
        
    } catch (error) {
        console.error('Export participants error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengekspor data'
        });
    }
};

// Get hero images
const getHeroImages = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT * FROM tbl_pengaturan_web 
            WHERE tipe = 'hero_image' 
            ORDER BY urutan ASC, created_at DESC`
        );
        
        res.json({
            success: true,
            data: rows
        });
        
    } catch (error) {
        console.error('Get hero images error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil gambar hero'
        });
    }
};

// Add hero image
const addHeroImage = async (req, res) => {
    console.log('========================================');
    console.log('🔴 CONTROLLER addHeroImage called');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    console.log('========================================');
    
    try {
        const { judul, deskripsi, urutan } = req.body;
        
        if (!req.file) {
            console.log('❌ No file uploaded');
            return res.status(400).json({
                success: false,
                message: 'Gambar harus diupload'
            });
        }
        
        console.log('✅ File received:', req.file.filename);
        
        const gambarPath = '/uploads/hero_images/' + req.file.filename;
        
        console.log('💾 Inserting to database...');
        const [result] = await db.query(
            `INSERT INTO tbl_pengaturan_web (tipe, judul, deskripsi, gambar_path, urutan, aktif) 
            VALUES ('hero_image', ?, ?, ?, ?, TRUE)`,
            [judul, deskripsi, gambarPath, urutan || 0]
        );
        
        console.log('✅ Database insert successful, ID:', result.insertId);
        
        res.status(201).json({
            success: true,
            message: 'Gambar hero berhasil ditambahkan',
            data: {
                id: result.insertId,
                judul,
                gambar_path: gambarPath
            }
        });
        
    } catch (error) {
        console.error('❌ Add hero image error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat menambahkan gambar'
        });
    }
};

// Update hero image
const updateHeroImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul, deskripsi, urutan, aktif } = req.body;
        
        // Check if hero image exists
        const [existing] = await db.query(
            'SELECT gambar_path FROM tbl_pengaturan_web WHERE id = ? AND tipe = "hero_image"',
            [id]
        );
        
        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Gambar hero tidak ditemukan'
            });
        }
        
        let gambarPath = existing[0].gambar_path;
        
        // If new file uploaded, delete old file and use new one
        if (req.file) {
            // Delete old file
            const oldFilePath = path.join(__dirname, '..', 'public', existing[0].gambar_path);
            if (fs.existsSync(oldFilePath)) {
                fs.unlinkSync(oldFilePath);
            }
            
            gambarPath = '/uploads/hero_images/' + req.file.filename;
        }
        
        await db.query(
            `UPDATE tbl_pengaturan_web 
            SET judul = ?, deskripsi = ?, gambar_path = ?, urutan = ?, aktif = ? 
            WHERE id = ?`,
            [judul, deskripsi, gambarPath, urutan || 0, aktif === 'true' || aktif === true, id]
        );
        
        res.json({
            success: true,
            message: 'Gambar hero berhasil diupdate'
        });
        
    } catch (error) {
        console.error('Update hero image error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengupdate gambar'
        });
    }
};

// Delete hero image
const deleteHeroImage = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get image path
        const [rows] = await db.query(
            'SELECT gambar_path FROM tbl_pengaturan_web WHERE id = ? AND tipe = "hero_image"',
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Gambar hero tidak ditemukan'
            });
        }
        
        // Delete file from filesystem
        const filePath = path.join(__dirname, '..', 'public', rows[0].gambar_path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        // Delete from database
        await db.query('DELETE FROM tbl_pengaturan_web WHERE id = ?', [id]);
        
        res.json({
            success: true,
            message: 'Gambar hero berhasil dihapus'
        });
        
    } catch (error) {
        console.error('Delete hero image error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat menghapus gambar'
        });
    }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const [stats] = await db.query('SELECT * FROM vw_statistik_dashboard');
        
        res.json({
            success: true,
            data: stats[0] || {
                total_peserta: 0,
                pending: 0,
                confirmed: 0,
                rejected: 0,
                total_sd: 0,
                total_smp: 0,
                total_sma: 0
            }
        });
        
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil statistik'
        });
    }
};

module.exports = {
    getAllParticipants,
    getParticipantDetail,
    verifyParticipant,
    exportParticipants,
    getHeroImages,
    addHeroImage,
    updateHeroImage,
    deleteHeroImage,
    getDashboardStats
};
