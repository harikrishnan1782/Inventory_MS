const dbPool = require('../config/db');
const { calculateGST } = require('../utils/gstCalc');

// GET: Render the New Sale form
exports.getNewSaleForm = async (req, res) => {
    try {
        const [items] = await dbPool.query('SELECT id, name, price, quantity FROM items WHERE quantity > 0 ORDER BY name ASC');
        res.render('sales/newSale', { 
            title: 'New Sale', 
            items, 
            user: req.session.user 
        });
    } catch (error) {
        req.flash('error_msg', 'Failed to load items.');
        res.redirect('/dashboard');
    }
};

// POST: Process a new sale
exports.createSale = async (req, res) => {
    const connection = await dbPool.getConnection();
    try {
        let { item_id, quantity, customer_name, customer_phone } = req.body;
        const userId = req.session.user.id;

        if (!Array.isArray(item_id)) item_id = [item_id];
        if (!Array.isArray(quantity)) quantity = [quantity];

        await connection.beginTransaction();

        let subtotal = 0;
        const processedItems = [];

        for (let i = 0; i < item_id.length; i++) {
            const id = parseInt(item_id[i]);
            const qty = parseInt(quantity[i]);
            if (!id || qty <= 0) continue;

            const [rows] = await connection.query('SELECT name, price, quantity FROM items WHERE id = ? FOR UPDATE', [id]);
            const item = rows[0];

            if (!item || item.quantity < qty) {
                throw new Error(`Insufficient stock for ${item ? item.name : 'Item ID ' + id}`);
            }

            const itemTotalPrice = item.price * qty;
            subtotal += itemTotalPrice;
            processedItems.push({ id, qty, price: item.price, totalPrice: itemTotalPrice });
        }

        const { gstAmount, totalAmount } = calculateGST(subtotal);

        const [saleResult] = await connection.query(
            'INSERT INTO sales (user_id, customer_name, customer_phone, subtotal, gst_amount, total_amount) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, customer_name || 'Walk-in', customer_phone || 'N/A', subtotal, gstAmount, totalAmount]
        );
        
        const newSaleId = saleResult.insertId;

        for (const pItem of processedItems) {
            await connection.query(
                'INSERT INTO sale_items (sale_id, item_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                [newSaleId, pItem.id, pItem.qty, pItem.price, pItem.totalPrice]
            );
            await connection.query('UPDATE items SET quantity = quantity - ? WHERE id = ?', [pItem.qty, pItem.id]);
        }

        await connection.commit();
        req.flash('success_msg', `Sale for ${customer_name} completed! Invoice #${newSaleId}`);
        res.redirect('/sales/list');
    } catch (error) {
        await connection.rollback();
        req.flash('error_msg', error.message);
        res.redirect('/sales/new');
    } finally {
        connection.release();
    }
};

// GET: View Sales History
exports.getSalesList = async (req, res) => {
    try {
        const [sales] = await dbPool.query(`
            SELECT s.*, u.username 
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.id
            ORDER BY s.sale_date DESC LIMIT 100
        `);
        res.render('sales/saleList', { title: 'Recent Sales', sales, user: req.session.user });
    } catch (error) {
        res.redirect('/dashboard');
    }
};

// GET: View Single Receipt
exports.getReceipt = async (req, res) => {
    try {
        const [sales] = await dbPool.query('SELECT * FROM sales WHERE id = ?', [req.params.id]);
        const [items] = await dbPool.query(`
            SELECT si.*, i.name 
            FROM sale_items si 
            JOIN items i ON si.item_id = i.id 
            WHERE si.sale_id = ?`, [req.params.id]);

        if (sales.length === 0) return res.redirect('/sales/list');
        res.render('sales/receipt', { layout: false, sale: sales[0], items });
    } catch (error) {
        res.redirect('/sales/list');
    }
};