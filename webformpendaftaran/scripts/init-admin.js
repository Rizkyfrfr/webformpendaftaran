/**
 * Initialize Admin Account
 * Creates default admin with hashed password
 */

const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function initAdmin() {
    let connection;
    
    try {
        console.log('🔐 Initializing admin account...');
        
        // Create database connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'jans123',
            database: process.env.DB_NAME || 'olimpiade_fst_unpatti',
            port: process.env.DB_PORT || 3306
        });
        
        console.log('✅ Connected to database');
        
        // Hash password
        const password = 'admin123';
        const hashedPassword = await bcrypt.hash(password, 10);
        
        console.log('✅ Password hashed');
        
        // Check if admin already exists
        const [existing] = await connection.query(
            'SELECT id FROM tbl_admin WHERE username = ?',
            ['admin']
        );
        
        if (existing.length > 0) {
            // Update existing admin
            await connection.query(
                'UPDATE tbl_admin SET password = ? WHERE username = ?',
                [hashedPassword, 'admin']
            );
            console.log('✅ Admin account updated');
        } else {
            // Insert new admin
            await connection.query(
                'INSERT INTO tbl_admin (username, password, email, nama_lengkap) VALUES (?, ?, ?, ?)',
                ['admin', hashedPassword, 'admin@fst.unpatti.ac.id', 'Administrator FST']
            );
            console.log('✅ Admin account created');
        }
        
        console.log('\n========================================');
        console.log('  Admin Account Details');
        console.log('========================================');
        console.log('Username: admin');
        console.log('Password: admin123');
        console.log('========================================');
        console.log('⚠️  IMPORTANT: Change password after first login!');
        console.log('========================================\n');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

initAdmin();
