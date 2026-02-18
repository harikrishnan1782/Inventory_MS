const express = require('express');
const router = express.Router();

// Import the report controller and authentication middleware
const reportController = require('../controllers/report.controller');
const authMiddleware = require('../middleware/auth.middleware');

// --------------------------------------------------------
// Report & Analytics Routes
// --------------------------------------------------------

// Apply authentication middleware so only logged-in users can access reports
router.use(authMiddleware.isAuthenticated);

// Optional: If you want ONLY admins to be able to view and download reports, 
// you can chain the isAdmin middleware by uncommenting the line below:
// router.use(authMiddleware.isAdmin);

// GET: Render the main sales report page
router.get('/', reportController.getReportPage);

// GET: Export sales data as a CSV file 
// (Triggered via buttons on the frontend passing ?filter=daily or ?filter=monthly)
router.get('/export', reportController.exportSalesCSV);

module.exports = router;