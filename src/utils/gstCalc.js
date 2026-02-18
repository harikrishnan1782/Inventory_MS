/**
 * GST Calculation Utility
 * Handles tax breakdowns for sales transactions.
 */

const GST_RATE = 18; // Default GST rate (18%)

/**
 * Calculates GST and Total Amount based on a subtotal.
 * @param {number} subtotal - The sum of (price * quantity) for all items.
 * @returns {object} - Contains subtotal, gstAmount, and totalAmount.
 */
exports.calculateGST = (subtotal) => {
    const numericSubtotal = parseFloat(subtotal) || 0;
    
    // Calculate tax amount: (Subtotal * Rate) / 100
    const gstAmount = (numericSubtotal * GST_RATE) / 100;
    
    // Total is the sum of items + the tax
    const totalAmount = numericSubtotal + gstAmount;

    return {
        subtotal: numericSubtotal.toFixed(2),
        gstAmount: gstAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        rate: GST_RATE
    };
};