const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createUser() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME
    });

    const password = 'your_custom_password'; // Change this!
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);

    await connection.execute(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['Hari', 'hari@ims.com', hash, 'admin']
    );

    console.log('User created successfully!');
    process.exit();
}

createUser();