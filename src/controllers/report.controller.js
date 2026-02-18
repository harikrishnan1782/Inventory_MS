const dbPool = require('../config/db');
const { Parser } = require('json2csv'); 

// --------------------------------------------------------
// GET: Render the Sales Report Page
// --------------------------------------------------------
exports.getReportPage = async (req, res) => {
    try {
        // Default view: Group sales by day for the current month
        const [monthlySales] = await dbPool.query(`
            SELECT 
                DATE(sale_date) as date, 
                COUNT(id) as total_transactions, 
                SUM(total_amount) as total_revenue
            FROM sales
            WHERE MONTH(sale_date) = MONTH(CURRENT_DATE())
              AND YEAR(sale_date) = YEAR(CURRENT_DATE())
            GROUP BY DATE(sale_date)
            ORDER BY date DESC
        `);

        res.render('reports/salesReport', {
            title: 'Sales Reports',
            monthlySales,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading reports:', error);
        req.flash('error_msg', 'Failed to load report data.');
        res.redirect('/dashboard');
    }
};

// --------------------------------------------------------
// GET: Generate and Export CSV File
// --------------------------------------------------------
exports.exportSalesCSV = async (req, res) => {
    try {
        const { filter } = req.query; // Expecting ?filter=daily or ?filter=monthly from the frontend buttons
        let query = '';

        // Dynamically adjust the SQL query based on the requested timeframe
        if (filter === 'daily') {
            query = `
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
            `;
        } else {
            // Default to Monthly report
            query = `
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
            `;
        }

        const [salesData] = await dbPool.query(query);

        // Handle case where there are no sales to export
        if (salesData.length === 0) {
            req.flash('error_msg', `No sales data found for the ${filter || 'monthly'} period.`);
            return res.redirect('/reports');
        }

        // Convert the raw SQL JSON array into a formatted CSV string
        const json2csvParser = new Parser();
        const csv = json2csvParser.parse(salesData);

        // Set HTTP headers to force the browser to download the file instead of displaying it
        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', `attachment; filename=sales_report_${filter || 'monthly'}.csv`);
        
        // Send the CSV data to the client
        return res.send(csv);

    } catch (error) {
        console.error('CSV Export Error:', error);
        req.flash('error_msg', 'An error occurred while generating the CSV file.');
        res.redirect('/reports');
    }
};