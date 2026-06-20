/**
 * Peserta (Participant) Controller
 * Handles participant registration and public data
 */

const db = require('../config/database');
const { validationResult } = require('express-validator');

// Register new participant
const register = async (req, res) => {
    try {
        console.log('[REGISTER] New registration attempt');
        console.log('[REGISTER] Body:', req.body);
        console.log('[REGISTER] Files:', req.files ? Object.keys(req.files) : 'No files');
        
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('[REGISTER] Validation errors:', errors.array());
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: errors.array()
            });
        }
        
        const { nama_lengkap, nisn, sekolah, email, no_wa, kategori } = req.body;
        
        // Check if files are uploaded
        if (!req.files || !req.files.foto || !req.files.kartu_pelajar || !req.files.bukti_bayar) {
            console.log('[REGISTER] Missing files');
            return res.status(400).json({
                success: false,
                message: 'All files (foto, kartu pelajar, bukti bayar) are required'
            });
        }
        
        // Get file paths
        const fotoPath = req.files.foto[0].path;
        const kartuPelajarPath = req.files.kartu_pelajar[0].path;
        const buktiBayarPath = req.files.bukti_bayar[0].path;
        
        console.log('[REGISTER] Files uploaded:', { fotoPath, kartuPelajarPath, buktiBayarPath });
        
        // Check if NISN already registered
        const [existing] = await db.query(
            'SELECT id FROM tbl_peserta WHERE nisn = ?',
            [nisn]
        );
        
        if (existing.length > 0) {
            console.log('[REGISTER] NISN already exists:', nisn);
            return res.status(400).json({
                success: false,
                message: 'NISN sudah terdaftar. Silakan gunakan NISN yang berbeda.'
            });
        }
        
        // Insert participant data (using prepared statement)
        console.log('[REGISTER] Inserting to database...');
        const [result] = await db.query(
            `INSERT INTO tbl_peserta 
            (nama_lengkap, nisn, sekolah, email, no_wa, kategori, foto_path, kartu_pelajar_path, bukti_bayar_path, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [nama_lengkap, nisn, sekolah, email, no_wa, kategori, fotoPath, kartuPelajarPath, buktiBayarPath]
        );
        
        console.log('[REGISTER] Success! ID:', result.insertId);
        
        res.status(201).json({
            success: true,
            message: 'Pendaftaran berhasil! Silakan tunggu verifikasi dari admin.',
            data: {
                id: result.insertId,
                nama_lengkap,
                kategori,
                status: 'pending'
            }
        });
        
    } catch (error) {
        console.error('[REGISTER] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mendaftar. Silakan coba lagi.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get confirmed participants (public)
const getConfirmedParticipants = async (req, res) => {
    try {
        const { kategori, search } = req.query;
        
        let query = `
            SELECT id, nama_lengkap, sekolah, kategori, status, created_at 
            FROM tbl_peserta 
            WHERE status = 'confirmed'
        `;
        const params = [];
        
        // Filter by category
        if (kategori && ['SD', 'SMP', 'SMA'].includes(kategori)) {
            query += ' AND kategori = ?';
            params.push(kategori);
        }
        
        // Search by name or school
        if (search && search.trim() !== '') {
            query += ' AND (nama_lengkap LIKE ? OR sekolah LIKE ?)';
            const searchTerm = `%${search.trim()}%`;
            params.push(searchTerm, searchTerm);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const [rows] = await db.query(query, params);
        
        res.json({
            success: true,
            data: rows,
            count: rows.length
        });
        
    } catch (error) {
        console.error('Get participants error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil data peserta'
        });
    }
};

// Get participant statistics (public)
const getStatistics = async (req, res) => {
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
        console.error('Get statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil statistik'
        });
    }
};

module.exports = {
    register,
    getConfirmedParticipants,
    getStatistics
};
