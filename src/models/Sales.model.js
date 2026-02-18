const dbPool = require('../config/db');

/**
 * Sales Model
 * This class handles database interactions specifically for the sales and sale_items tables.
 */
class Sales {
    
    // Fetch all sales history with the staff member who processed it
    static async findAll(limit = 100) {
        const [rows] = await dbPool.query(`
            SELECT s.id, s.total_amount, s.sale_date, u.username 
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.id
            ORDER BY s.sale_date DESC
            LIMIT ?
        `, [limit]);
        return rows;
    }

    // Fetch a single sale's main details by its ID
    static async findById(id) {
        const [rows] = await dbPool.query(`
            SELECT s.*, u.username 
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        `, [id]);
        return rows[0];
    }

    // Fetch all the individual line items (receipt details) for a specific sale
    static async findSaleItems(saleId) {
        const [rows] = await dbPool.query(`
            SELECT si.quantity, si.unit_price, si.total_price, i.name, i.sku
            FROM sale_items si
            LEFT JOIN items i ON si.item_id = i.id
            WHERE si.sale_id = ?
        `, [saleId]);
        return rows;
    }

    // Fetch high-level metrics for the dashboard
    static async getMetrics() {
        const [rows] = await dbPool.query('SELECT COUNT(*) as total_transactions, SUM(total_amount) as total_revenue FROM sales');
        return rows[0];
    }

    // Fetch daily sales report data
    static async getDailyReport() {
        const [rows] = await dbPool.query(`
            SELECT 
                s.id AS Sale_ID, 
                u.username AS Staff_Member, 
                s.subtotal AS Subtotal, 
                s.gst_amount AS GST, 
                s.total_amount AS Total, 
                s.sale_date AS Date_and_Time
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE DATE(s.sale_date) = CURRENT_DATE()
            ORDER BY s.sale_date DESC
        `);
        return rows;
    }

    // Fetch monthly sales report data
    static async getMonthlyReport() {
        const [rows] = await dbPool.query(`
            SELECT 
                s.id AS Sale_ID, 
                u.username AS Staff_Member, 
                s.subtotal AS Subtotal, 
                s.gst_amount AS GST, 
                s.total_amount AS Total, 
                s.sale_date AS Date_and_Time
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE MONTH(s.sale_date) = MONTH(CURRENT_DATE())
              AND YEAR(s.sale_date) = YEAR(CURRENT_DATE())
            ORDER BY s.sale_date DESC
        `);
        return rows;
    }
}

module.exports = Sales;