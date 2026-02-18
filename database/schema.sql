-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS inventory_system;
USE inventory_system;

-- --------------------------------------------------------
-- 1. USERS TABLE
-- Stores admin and staff credentials
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL, -- Will store bcrypt hashed passwords
    role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- 2. ITEMS TABLE
-- Stores inventory data and stock levels
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE, -- Stock Keeping Unit (Barcode/ID)
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL, -- 10 digits total, 2 after decimal
    quantity INT NOT NULL DEFAULT 0, -- Current stock level
    min_stock_level INT NOT NULL DEFAULT 5, -- Threshold for low-stock alerts
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexing quantity helps speed up queries for low-stock alerts
    INDEX idx_quantity (quantity) 
);

-- --------------------------------------------------------
-- 3. SALES TABLE
-- Stores the overarching invoice/receipt details
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT, -- Tracks which staff/admin processed the sale
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    gst_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint linking to the user who made the sale
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- 4. SALE_ITEMS TABLE
-- Stores the individual line items for each sale
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS sale_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_id INT NOT NULL,
    item_id INT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL, -- Price at the time of sale (in case item price changes later)
    total_price DECIMAL(10, 2) NOT NULL, -- quantity * unit_price
    
    -- Foreign key constraints
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL
);

ALTER TABLE sales 
ADD COLUMN customer_name VARCHAR(100) AFTER user_id,
ADD COLUMN customer_phone VARCHAR(15) AFTER customer_name;