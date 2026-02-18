const dbPool = require('../config/db');

/**
 * User Model
 * This class handles database interactions for the users table.
 */
class User {
    
    // --------------------------------------------------------
    // Fetch a user by their email (Crucial for the Login process)
    // --------------------------------------------------------
    static async findByEmail(email) {
        const [rows] = await dbPool.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0]; // Returns the user object if found, or undefined if not
    }

    // --------------------------------------------------------
    // Fetch a user by their ID (Useful for profile pages or middleware)
    // --------------------------------------------------------
    static async findById(id) {
        // Notice we explicitly exclude the password_hash here for security
        // We don't want to accidentally send password hashes to the frontend!
        const [rows] = await dbPool.query(
            'SELECT id, username, email, role, created_at FROM users WHERE id = ?', 
            [id]
        );
        return rows[0];
    }

    // --------------------------------------------------------
    // Create a new user (Useful for your seed script or an Admin panel)
    // --------------------------------------------------------
    static async create(userData) {
        const { username, email, password_hash, role } = userData;
        const [result] = await dbPool.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, password_hash, role || 'staff'] // Default to staff if no role provided
        );
        return result.insertId;
    }

    // --------------------------------------------------------
    // Fetch all users (Useful if you build a "Manage Staff" page later)
    // --------------------------------------------------------
    static async findAll() {
        const [rows] = await dbPool.query(
            'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        return rows;
    }
}

module.exports = User;