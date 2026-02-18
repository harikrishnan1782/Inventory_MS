const express = require('express');
const router = express.Router();

// Import the item controller and authentication middleware
const itemController = require('../controllers/item.controller');
const authMiddleware = require('../middleware/auth.middleware');

// --------------------------------------------------------
// Item / Inventory Routes
// --------------------------------------------------------

// Apply authentication middleware to all item routes
// This ensures that an unauthenticated user cannot access the inventory
router.use(authMiddleware.isAuthenticated);

// GET: View the list of all inventory items
router.get('/', itemController.getAllItems);

// GET: Render the form to add a new item
router.get('/add', itemController.getAddItemForm);

// POST: Handle the submission of the new item form
router.post('/add', itemController.addItem);

// GET: Render the form to edit an existing item (requires item ID)
router.get('/edit/:id', itemController.getEditItemForm);

// POST: Handle the submission of the edited item data
router.post('/edit/:id', itemController.updateItem);

// POST: Delete an item from the database
// Note: We use POST instead of DELETE so we can trigger it easily from standard HTML forms in EJS
router.post('/delete/:id', itemController.deleteItem);

module.exports = router;