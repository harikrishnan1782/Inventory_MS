const mysql = require('mysql2/promise');
require('dotenv').config(); // Ensure environment variables are loaded

// Create a connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10, // Adjust based on expected traffic
    queueLimit: 0
});

// Test the database connection upon initialization
pool.getConnection()
    .then(connection => {
        console.log('✅ MySQL Database connected successfully.');
        connection.release(); // Release the connection back to the pool
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err.message);
    });

module.exports = pool;