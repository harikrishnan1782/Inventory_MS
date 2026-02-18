const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// --------------------------------------------------------
// Authentication Routes
// --------------------------------------------------------

// GET: Render the login page
router.get('/login', authController.getLoginPage);

// POST: Handle the login form submission
router.post('/login', authController.loginUser);

// GET: Handle user logout
router.get('/logout', authController.logoutUser);

// --------------------------------------------------------
// Staff Registration Routes (Admin only via UI access)
// --------------------------------------------------------

// GET: Render the registration/add-staff page
router.get('/register', authController.getRegisterPage);

// POST: Handle the registration form submission
router.post('/register', authController.registerUser);

module.exports = router;