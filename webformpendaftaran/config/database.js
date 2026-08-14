/**
 * Database Configuration
 * MySQL 8.0.46 Connection Pool
 */

const mysql = require('mysql2');
require('dotenv').config();

// DEBUG: tampilkan nilai environment variable yang benar-benar terbaca
console.log('DEBUG DB_HOST:', process.env.DB_HOST);
console.log('DEBUG DB_USER:', process.env.DB_USER);
console.log('DEBUG DB_NAME:', process.env.DB_NAME);
console.log('DEBUG DB_PORT:', process.env.DB_PORT);
console.log('DEBUG DB_PASSWORD exists:', !!process.env.DB_PASSWORD);

// Create connection pool for better performance
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'jans123',
    database: process.env.DB_NAME || 'olimpiade_fst_unpatti',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Get promise-based pool
const promisePool = pool.promise();

// Test database connection
pool.getConnection((err, connection) => {
    if (err) {
        // DEBUG: cetak detail error lengkap, bukan cuma err.message
        console.error('❌ Database connection failed:', JSON.stringify(err, Object.getOwnPropertyNames(err)));
        console.error('Please check your MySQL configuration in .env file');
        process.exit(1);
    }
    console.log('✅ Database connected successfully');
    connection.release();
});

// Handle pool errors
pool.on('error', (err) => {
    console.error('❌ Database pool error:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.error('Database connection was closed.');
    }
    if (err.code === 'ER_CON_COUNT_ERROR') {
        console.error('Database has too many connections.');
    }
    if (err.code === 'ECONNREFUSED') {
        console.error('Database connection was refused.');
    }
});

module.exports = {
    pool,
    promisePool,
    query: (sql, params) => promisePool.query(sql, params)
};
