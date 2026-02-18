const dbPool = require('../config/db');

/**
 * Item Model
 * This class handles all direct database interactions for Inventory Items.
 * Note: While our controllers currently use direct `dbPool.query()` calls for simplicity, 
 * moving those queries into this model file is a great way to keep your code DRY (Don't Repeat Yourself) 
 * if your application grows larger!
 */
class Item {
    
    // Fetch all items from the database
    static async findAll() {
        const [rows] = await dbPool.query('SELECT * FROM items ORDER BY name ASC');
        return rows;
    }

    // Fetch a single item by its ID
    static async findById(id) {
        const [rows] = await dbPool.query('SELECT * FROM items WHERE id = ?', [id]);
        return rows[0];
    }

    // Fetch all items that currently have stock > 0 (Useful for the Sales form)
    static async findAvailableForSale() {
        const [rows] = await dbPool.query('SELECT id, name, price, quantity FROM items WHERE quantity > 0 ORDER BY name ASC');
        return rows;
    }

    // Fetch items that have fallen below their minimum stock level
    static async findLowStock() {
        const [rows] = await dbPool.query('SELECT id, name, sku, quantity, min_stock_level FROM items WHERE quantity <= min_stock_level ORDER BY quantity ASC');
        return rows;
    }

    // Create a new item
    static async create(itemData) {
        const { sku, name, description, price, quantity, min_stock_level } = itemData;
        const [result] = await dbPool.query(
            'INSERT INTO items (sku, name, description, price, quantity, min_stock_level) VALUES (?, ?, ?, ?, ?, ?)',
            [sku, name, description, price, quantity, min_stock_level]
        );
        return result.insertId;
    }

    // Update an existing item
    static async update(id, itemData) {
        const { sku, name, description, price, quantity, min_stock_level } = itemData;
        const [result] = await dbPool.query(
            'UPDATE items SET sku = ?, name = ?, description = ?, price = ?, quantity = ?, min_stock_level = ? WHERE id = ?',
            [sku, name, description, price, quantity, min_stock_level, id]
        );
        return result.affectedRows > 0;
    }

    // Delete an item
    static async delete(id) {
        const [result] = await dbPool.query('DELETE FROM items WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Item;