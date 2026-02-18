/**
 * Stock Alert Utility
 * Monitors inventory levels and identifies items needing replenishment.
 */

/**
 * Filters a list of items to find those at or below critical levels.
 * @param {Array} items - Array of item objects from the database.
 * @returns {Object} - Grouped analysis of stock health.
 */
exports.analyzeStockLevels = (items) => {
    if (!Array.isArray(items)) return { outOfStock: [], lowStock: [], healthy: [] };

    const outOfStock = [];
    const lowStock = [];
    const healthy = [];

    items.forEach(item => {
        const qty = parseInt(item.quantity) || 0;
        const min = parseInt(item.min_stock_level) || 0;

        if (qty <= 0) {
            outOfStock.push(item);
        } else if (qty <= min) {
            lowStock.push(item);
        } else {
            healthy.push(item);
        }
    });

    return {
        outOfStock,
        lowStock,
        totalCritical: outOfStock.length + lowStock.length,
        healthyCount: healthy.length,
        // Summary for a quick dashboard text alert
        alertMessage: outOfStock.length > 0 
            ? `Attention: ${outOfStock.length} items are completely out of stock!` 
            : (lowStock.length > 0 ? `Notice: ${lowStock.length} items are reaching low levels.` : 'All stock levels healthy.')
    };
};

/**
 * Formats a stock status badge class for Bootstrap UI.
 * @param {number} quantity 
 * @param {number} minLevel 
 * @returns {string} - Bootstrap color class
 */
exports.getStatusColor = (quantity, minLevel) => {
    if (quantity <= 0) return 'danger';     // Red
    if (quantity <= minLevel) return 'warning'; // Yellow
    return 'success';                       // Green
};