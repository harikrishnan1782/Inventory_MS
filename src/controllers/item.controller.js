const dbPool = require('../config/db');

// --------------------------------------------------------
// GET: View all inventory items
// --------------------------------------------------------
exports.getAllItems = async (req, res) => {
    try {
        const [items] = await dbPool.query('SELECT * FROM items ORDER BY name ASC');
        
        res.render('items/list', {
            title: 'Inventory List',
            items,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching items:', error);
        req.flash('error_msg', 'Failed to load inventory.');
        res.redirect('/');
    }
};

// --------------------------------------------------------
// GET: Render the Add Item form
// --------------------------------------------------------
exports.getAddItemForm = (req, res) => {
    res.render('items/add', {
        title: 'Add New Item',
        user: req.session.user
    });
};

// --------------------------------------------------------
// POST: Process Add Item form submission
// --------------------------------------------------------
exports.addItem = async (req, res) => {
    const { sku, name, description, price, quantity, min_stock_level } = req.body;

    try {
        await dbPool.query(
            'INSERT INTO items (sku, name, description, price, quantity, min_stock_level) VALUES (?, ?, ?, ?, ?, ?)',
            [sku, name, description, price, quantity, min_stock_level]
        );
        
        req.flash('success_msg', 'Item added successfully!');
        res.redirect('/items');
    } catch (error) {
        console.error('Error adding item:', error);
        // Handle MySQL duplicate entry error for SKU
        if (error.code === 'ER_DUP_ENTRY') {
            req.flash('error_msg', 'An item with that SKU already exists.');
        } else {
            req.flash('error_msg', 'Failed to add item. Please try again.');
        }
        res.redirect('/items/add');
    }
};

// --------------------------------------------------------
// GET: Render the Edit Item form
// --------------------------------------------------------
exports.getEditItemForm = async (req, res) => {
    const { id } = req.params;

    try {
        const [items] = await dbPool.query('SELECT * FROM items WHERE id = ?', [id]);
        
        if (items.length === 0) {
            req.flash('error_msg', 'Item not found.');
            return res.redirect('/items');
        }

        res.render('items/edit', {
            title: 'Edit Item',
            item: items[0],
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching item for edit:', error);
        req.flash('error_msg', 'Failed to load item details.');
        res.redirect('/items');
    }
};

// --------------------------------------------------------
// POST: Process Edit Item form submission
// --------------------------------------------------------
exports.updateItem = async (req, res) => {
    const { id } = req.params;
    const { sku, name, description, price, quantity, min_stock_level } = req.body;

    try {
        await dbPool.query(
            'UPDATE items SET sku = ?, name = ?, description = ?, price = ?, quantity = ?, min_stock_level = ? WHERE id = ?',
            [sku, name, description, price, quantity, min_stock_level, id]
        );
        
        req.flash('success_msg', 'Item updated successfully!');
        res.redirect('/items');
    } catch (error) {
        console.error('Error updating item:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            req.flash('error_msg', 'Another item is already using that SKU.');
        } else {
            req.flash('error_msg', 'Failed to update item.');
        }
        res.redirect(`/items/edit/${id}`);
    }
};

// --------------------------------------------------------
// POST: Process Item Deletion
// --------------------------------------------------------
exports.deleteItem = async (req, res) => {
    const { id } = req.params;

    // Optional: You could add a check here to prevent non-admins from deleting items
    // if (req.session.user.role !== 'admin') { return res.redirect('/items'); }

    try {
        await dbPool.query('DELETE FROM items WHERE id = ?', [id]);
        req.flash('success_msg', 'Item deleted successfully!');
        res.redirect('/items');
    } catch (error) {
        console.error('Error deleting item:', error);
        // Handle error if item is tied to existing sales (foreign key constraint)
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
             req.flash('error_msg', 'Cannot delete item: It is part of existing sales records.');
        } else {
             req.flash('error_msg', 'Failed to delete item.');
        }
        res.redirect('/items');
    }
};