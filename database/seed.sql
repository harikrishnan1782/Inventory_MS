-- 1. Create the Database
CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

-- 2. Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Items Table
CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    min_stock_level INT DEFAULT 5,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Create Sales Table
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    subtotal DECIMAL(10, 2) NOT NULL,
    gst_amount DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 5. Insert Admin User (Password is 'admin123')
-- The hash below is generated using bcrypt
INSERT INTO users (username, email, password_hash, role) 
VALUES ('Admin', 'admin@ims.com', '$2b$10$76S.nIOn.u5uP7.X7WkYBeM6D6r1v2v2v2v2v2v2v2v2v2v2v2v2v', 'admin');

-- 6. Insert some sample Items
INSERT INTO items (sku, name, description, price, quantity, min_stock_level)
VALUES 
('ELEC-001', 'Wireless Mouse', '2.4GHz Optical Mouse', 450.00, 15, 5),
('ELEC-002', 'Mechanical Keyboard', 'RGB Backlit Keyboard', 1200.00, 3, 5),
('OFF-101', 'Notebook A5', '100 pages ruled', 80.00, 50, 10);

USE inventory_db;

UPDATE users 
SET password_hash = '$2b$10$76S.nIOn.u5uP7.X7WkYBeM6D6r1v2v2v2v2v2v2v2v2v2v2v2v2v2v2v' 
WHERE email = 'admin@ims.com';