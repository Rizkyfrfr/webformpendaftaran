-- ========================================
-- Database Schema for Olimpiade Sains FST Unpatti 2026
-- Complete Schema (Merged from all SQL files)
-- MySQL 8.0+
-- ========================================

-- Create Database
CREATE DATABASE IF NOT EXISTS olimpiade_fst_unpatti 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE olimpiade_fst_unpatti;

-- ========================================
-- Table: tbl_admin
-- Purpose: Store admin user credentials
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    nama_lengkap VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: tbl_panitia
-- Purpose: Store panitia accounts (created by admin)
-- Role: Only manage participants (verify/reject)
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_panitia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    nama_lengkap VARCHAR(100) NOT NULL,
    no_hp VARCHAR(15),
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    
    FOREIGN KEY (created_by) REFERENCES tbl_admin(id) ON DELETE CASCADE,
    INDEX idx_username (username),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: tbl_peserta
-- Purpose: Store participant registration data
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_peserta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    nisn VARCHAR(10) NOT NULL,
    sekolah VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL,
    no_wa VARCHAR(15) NOT NULL,
    kategori ENUM('SD', 'SMP', 'SMA') NOT NULL,
    
    -- File uploads
    foto_path VARCHAR(255),
    kartu_pelajar_path VARCHAR(255),
    bukti_bayar_path VARCHAR(255),
    
    -- Verification status
    status ENUM('pending', 'confirmed', 'rejected') DEFAULT 'pending',
    alasan_penolakan TEXT NULL,
    verified_by INT NULL,
    verified_by_panitia INT NULL,
    verified_at TIMESTAMP NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    FOREIGN KEY (verified_by) REFERENCES tbl_admin(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by_panitia) REFERENCES tbl_panitia(id) ON DELETE SET NULL,
    
    -- Indexes for performance
    INDEX idx_kategori (kategori),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_nisn (nisn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: tbl_pengaturan_web
-- Purpose: Store website settings (hero slider images)
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_pengaturan_web (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipe ENUM('hero_image', 'kontak', 'pengumuman') NOT NULL,
    judul VARCHAR(200),
    deskripsi TEXT,
    gambar_path VARCHAR(255),
    urutan INT DEFAULT 0,
    aktif BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tipe (tipe),
    INDEX idx_aktif (aktif),
    INDEX idx_urutan (urutan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: tbl_logo
-- Purpose: Store logo images (Unpatti & FST)
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_logo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(50) NOT NULL UNIQUE,
    deskripsi VARCHAR(200),
    logo_path VARCHAR(255) NOT NULL,
    tipe ENUM('unpatti', 'fst') NOT NULL,
    aktif BOOLEAN DEFAULT TRUE,
    uploaded_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (uploaded_by) REFERENCES tbl_admin(id) ON DELETE CASCADE,
    INDEX idx_tipe (tipe),
    INDEX idx_aktif (aktif)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- Table: tbl_konten_homepage
-- Purpose: Store editable homepage content
-- ========================================
CREATE TABLE IF NOT EXISTS tbl_konten_homepage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section VARCHAR(50) NOT NULL UNIQUE,
    judul VARCHAR(200),
    subjudul VARCHAR(200),
    deskripsi TEXT,
    konten_json JSON,
    aktif BOOLEAN DEFAULT TRUE,
    updated_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (updated_by) REFERENCES tbl_admin(id) ON DELETE CASCADE,
    INDEX idx_section (section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- DEFAULT DATA
-- ========================================

-- Insert default admin account
-- Username: admin
-- Password: admin123
-- Note: Password will be hashed by init-admin.js script
INSERT INTO tbl_admin (username, password, email, nama_lengkap) VALUES 
('admin', '$2b$10$placeholder', 'admin@fst.unpatti.ac.id', 'Administrator FST')
ON DUPLICATE KEY UPDATE username=username;

-- Insert default hero slider images
INSERT INTO tbl_pengaturan_web (tipe, judul, deskripsi, gambar_path, urutan, aktif) VALUES
('hero_image', 'Olimpiade Sains 2024', 'Dokumentasi Olimpiade Sains FST Unpatti 2024', '/images/hero1.jpg', 1, TRUE),
('hero_image', 'Peserta Olimpiade', 'Para peserta olimpiade sains dari berbagai sekolah', '/images/hero2.jpg', 2, TRUE),
('hero_image', 'Kompetisi Sains', 'Suasana kompetisi olimpiade sains', '/images/hero3.jpg', 3, TRUE)
ON DUPLICATE KEY UPDATE tipe=tipe;

-- Insert default logos
INSERT INTO tbl_logo (nama, deskripsi, logo_path, tipe, aktif, uploaded_by) VALUES
('Logo Unpatti', 'Logo Universitas Pattimura', '/images/logo-unpatti.svg', 'unpatti', TRUE, 1),
('Logo FST', 'Logo Fakultas Sains dan Teknologi', '/images/logo-fst.svg', 'fst', TRUE, 1)
ON DUPLICATE KEY UPDATE nama=nama;

-- Insert default homepage content
INSERT INTO tbl_konten_homepage (section, judul, subjudul, deskripsi, updated_by) VALUES
('hero', 'Olimpiade Sains FST Unpatti 2026', 'Wujudkan Prestasi, Raih Masa Depan Gemilang', NULL, 1),
('pendaftaran', 'Pilih Kategori Pendaftaran', 'Daftarkan diri Anda sesuai jenjang pendidikan', NULL, 1),
('peserta', 'Daftar Peserta Terkonfirmasi', 'Peserta yang telah diverifikasi dan dikonfirmasi', NULL, 1)
ON DUPLICATE KEY UPDATE section=section;

-- ========================================
-- VIEWS
-- ========================================

-- View: vw_peserta_confirmed
-- Purpose: Quick view for confirmed participants (public display)
CREATE OR REPLACE VIEW vw_peserta_confirmed AS
SELECT 
    id,
    nama_lengkap,
    sekolah,
    kategori,
    status,
    created_at
FROM tbl_peserta
WHERE status = 'confirmed'
ORDER BY created_at DESC;

-- View: vw_statistik_dashboard
-- Purpose: Dashboard statistics
CREATE OR REPLACE VIEW vw_statistik_dashboard AS
SELECT 
    COUNT(*) as total_peserta,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
    SUM(CASE WHEN kategori = 'SD' THEN 1 ELSE 0 END) as total_sd,
    SUM(CASE WHEN kategori = 'SMP' THEN 1 ELSE 0 END) as total_smp,
    SUM(CASE WHEN kategori = 'SMA' THEN 1 ELSE 0 END) as total_sma
FROM tbl_peserta;

-- View: vw_panitia_active
-- Purpose: Active panitia accounts
CREATE OR REPLACE VIEW vw_panitia_active AS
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
WHERE p.status = 'active'
ORDER BY p.created_at DESC;

-- ========================================
-- STORED PROCEDURES
-- ========================================

-- Procedure: sp_verify_peserta
-- Purpose: Verify participant (accept/reject)
DELIMITER //

CREATE PROCEDURE sp_verify_peserta(
    IN p_peserta_id INT,
    IN p_admin_id INT,
    IN p_status ENUM('confirmed', 'rejected'),
    IN p_alasan_penolakan TEXT
)
BEGIN
    UPDATE tbl_peserta
    SET 
        status = p_status,
        verified_by = p_admin_id,
        verified_at = CURRENT_TIMESTAMP,
        alasan_penolakan = CASE WHEN p_status = 'rejected' THEN p_alasan_penolakan ELSE NULL END
    WHERE id = p_peserta_id;
    
    SELECT ROW_COUNT() as affected_rows;
END //

DELIMITER ;

-- Procedure: sp_create_panitia
-- Purpose: Create new panitia account
DELIMITER //

CREATE PROCEDURE sp_create_panitia(
    IN p_username VARCHAR(50),
    IN p_password VARCHAR(255),
    IN p_email VARCHAR(100),
    IN p_nama_lengkap VARCHAR(100),
    IN p_no_hp VARCHAR(15),
    IN p_created_by INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Error creating panitia account' as error;
    END;
    
    START TRANSACTION;
    
    INSERT INTO tbl_panitia (username, password, email, nama_lengkap, no_hp, created_by)
    VALUES (p_username, p_password, p_email, p_nama_lengkap, p_no_hp, p_created_by);
    
    COMMIT;
    
    SELECT LAST_INSERT_ID() as panitia_id, 'Panitia account created successfully' as message;
END //

DELIMITER ;

-- Procedure: sp_delete_panitia
-- Purpose: Delete panitia account
DELIMITER //

CREATE PROCEDURE sp_delete_panitia(
    IN p_panitia_id INT
)
BEGIN
    DELETE FROM tbl_panitia WHERE id = p_panitia_id;
    SELECT ROW_COUNT() as affected_rows;
END //

DELIMITER ;

-- ========================================
-- TRIGGERS
-- ========================================

-- Trigger: trg_peserta_before_update
-- Purpose: Auto-update updated_at timestamp
DELIMITER //

CREATE TRIGGER trg_peserta_before_update
BEFORE UPDATE ON tbl_peserta
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //

DELIMITER ;

-- ========================================
-- Database Schema Created Successfully
-- ========================================
SELECT 'Database schema created successfully!' as message;
SELECT 'Please run: node scripts/init-admin.js to create admin account' as next_step;
