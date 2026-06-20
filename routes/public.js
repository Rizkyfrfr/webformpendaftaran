/**
 * Public Routes
 * Accessible without authentication
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/public/hero-images - Get active hero images
router.get('/hero-images', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id, judul, deskripsi, gambar_path, urutan 
            FROM tbl_pengaturan_web 
            WHERE tipe = 'hero_image' AND aktif = TRUE 
            ORDER BY urutan ASC, created_at DESC`
        );
        
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Get public hero images error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil gambar hero',
            data: []
        });
    }
});

// GET /api/public/content - Get all public content
router.get('/content', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM tbl_content ORDER BY section, key_name');
        
        // Group by section
        const grouped = {};
        rows.forEach(row => {
            if (!grouped[row.section]) {
                grouped[row.section] = {};
            }
            grouped[row.section][row.key_name] = row.value;
        });
        
        res.json({
            success: true,
            data: grouped
        });
    } catch (error) {
        console.error('Get public content error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil konten',
            data: {}
        });
    }
});

// GET /api/public/logos - Get active logos
router.get('/logos', async (req, res) => {
    try {
        const { tipe } = req.query;
        
        let query = 'SELECT * FROM tbl_logo WHERE aktif = TRUE';
        const params = [];
        
        if (tipe) {
            query += ' AND tipe = ?';
            params.push(tipe);
        }
        
        query += ' ORDER BY tipe ASC, created_at DESC';
        
        const [rows] = await db.query(query, params);
        
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Get public logos error:', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil logo',
            data: []
        });
    }
});

module.exports = router;
