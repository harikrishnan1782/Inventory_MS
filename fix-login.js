const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function resetAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME
        });

        const password = 'admin'; // You will log in with this!
        const saltRounds = 10;
        const hash = await bcrypt.hash(password, saltRounds);

        // This replaces the old admin or creates a new one
        await connection.execute(`
            INSERT INTO users (username, email, password_hash, role) 
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE password_hash = ?`,
            ['Admin', 'admin@ims.com', hash, 'admin', hash]
        );

        console.log("--------------------------------------");
        console.log("SUCCESS: Admin user is ready!");
        console.log("Email: admin@ims.com");
        console.log("Password: admin");
        console.log("--------------------------------------");
        
        process.exit(0);
    } catch (error) {
        console.error("ERROR:", error.message);
        process.exit(1);
    }
}

resetAdmin();
