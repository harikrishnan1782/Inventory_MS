const dbPool = require('../config/db');

// --------------------------------------------------------
// GET: Render the Main Dashboard
// --------------------------------------------------------
exports.getDashboard = async (req, res) => {
    try {
        // We use Promise.all to run all these database queries simultaneously.
        // This makes the dashboard load much faster than awaiting them one by one.
        const [
            [totalItemsResult],
            [salesMetricsResult],
            [lowStockItems],
            [recentSales]
        ] = await Promise.all([
            // 1. Get total distinct items in inventory
            dbPool.query('SELECT COUNT(*) as count FROM items'),

            // 2. Get total revenue and total number of sales
            dbPool.query('SELECT COUNT(*) as total_transactions, SUM(total_amount) as total_revenue FROM sales'),

            // 3. Get items running low on stock (quantity <= min_stock_level)
            dbPool.query('SELECT id, name, sku, quantity, min_stock_level FROM items WHERE quantity <= min_stock_level ORDER BY quantity ASC LIMIT 10'),

            // 4. Get the 5 most recent sales
            dbPool.query(`
                SELECT s.id, s.total_amount, s.sale_date, u.username 
                FROM sales s
                LEFT JOIN users u ON s.user_id = u.id
                ORDER BY s.sale_date DESC
                LIMIT 5
            `)
        ]);

        // Extract the scalar values from the count/sum queries
        const totalItems = totalItemsResult[0].count;
        const totalRevenue = salesMetricsResult[0].total_revenue || 0; // Fallback to 0 if no sales
        const totalTransactions = salesMetricsResult[0].total_transactions;

        // Render the dashboard view and pass all the data to the EJS template
        res.render('dashboard/dashboard', {
            title: 'Dashboard',
            user: req.session.user,
            metrics: {
                totalItems,
                totalRevenue,
                totalTransactions
            },
            lowStockItems,
            recentSales
        });

    } catch (error) {
        console.error('Error loading dashboard data:', error);
        req.flash('error_msg', 'Failed to load dashboard metrics.');
        // If the dashboard fails, we just render it with empty data to prevent a redirect loop
        res.render('dashboard/dashboard', {
            title: 'Dashboard (Error)',
            user: req.session.user,
            metrics: { totalItems: 0, totalRevenue: 0, totalTransactions: 0 },
            lowStockItems: [],
            recentSales: []
        });
    }
};