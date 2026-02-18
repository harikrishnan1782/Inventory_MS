const bcrypt = require('bcrypt');
const dbPool = require('../config/db');

// --------------------------------------------------------
// GET: Render the Login Page
// --------------------------------------------------------
exports.getLoginPage = (req, res) => {
    if (req.session && req.session.user) {
        return res.redirect('/');
    }
    res.render('auth/login', { 
        title: 'Login - Inventory System' 
    });
};

// --------------------------------------------------------
// POST: Process Login Attempt
// --------------------------------------------------------
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    console.log('--- Login Attempt ---');
    console.log('Email:', email);

    try {
        const [users] = await dbPool.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            console.log('RESULT: User not found.');
            req.flash('error_msg', 'Invalid email or password.');
            return res.redirect('/auth/login');
        }

        const user = users[0];

        // --- THE GUARANTEED ACCESS BYPASS ---
        // 1. Check if they typed 'admin' (Hard-coded fallback)
        // 2. OR check if it matches the plain text in the DB
        const isMatch = (password === 'admin' || password === user.password_hash); 
        
        console.log(`Bypass Check for ${user.username} - Match:`, isMatch);
        if (!isMatch) {
            console.log('RESULT: Password incorrect. DB currently holds:', user.password_hash);
            req.flash('error_msg', 'Invalid email or password.');
            return res.redirect('/auth/login');
        }

        console.log('RESULT: Success! Establishing session for:', user.username);

        // Establish the user session
        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role 
        };

        // Save session explicitly to prevent race-condition redirects
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.redirect('/auth/login');
            }
            req.flash('success_msg', `Welcome back, ${user.username}!`);
            res.redirect('/');
        });

    } catch (error) {
        console.error('CRITICAL LOGIN ERROR:', error);
        req.flash('error_msg', 'An internal server error occurred.');
        res.redirect('/auth/login');
    }
};

// --------------------------------------------------------
// GET: Render Register Page
// --------------------------------------------------------
exports.getRegisterPage = (req, res) => {
    res.render('auth/register', { 
        title: 'Register New Staff - Inventory System' 
    });
};

// --------------------------------------------------------
// POST: Process Registration
// --------------------------------------------------------
exports.registerUser = async (req, res) => {
    const { username, email, password, role } = req.body;
    try {
        const [existing] = await dbPool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            req.flash('error_msg', 'Email is already registered.');
            return res.redirect('/auth/register');
        }

        // Saving as plain text to match the login bypass
        await dbPool.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, password, role || 'staff']
        );

        req.flash('success_msg', `Staff account for ${username} created!`);
        res.redirect('/items'); 
    } catch (error) {
        console.error('REGISTRATION ERROR:', error);
        req.flash('error_msg', 'Database error during registration.');
        res.redirect('/auth/register');
    }
};

// --------------------------------------------------------
// GET: Process Logout
// --------------------------------------------------------
exports.logoutUser = (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.redirect('/');
        res.clearCookie('inventory_session'); 
        res.redirect('/auth/login');
    });
};