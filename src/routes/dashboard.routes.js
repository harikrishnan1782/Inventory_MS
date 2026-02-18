const express = require('express');
const router = express.Router();

// Import the dashboard controller and authentication middleware
const dashboardController = require('../controllers/dashboard.controller');
const authMiddleware = require('../middleware/auth.middleware');

// --------------------------------------------------------
// Dashboard Routes
// --------------------------------------------------------

// GET: Render the main admin/staff dashboard
// We apply the isAuthenticated middleware directly to this route to ensure 
// users cannot bypass the login screen by navigating straight to the root URL.
router.get('/', authMiddleware.isAuthenticated, dashboardController.getDashboard);

module.exports = router;