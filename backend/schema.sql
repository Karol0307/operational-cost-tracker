CREATE DATABASE IF NOT EXISTS cost_tracker_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE cost_tracker_db;

CREATE TABLE IF NOT EXISTS categories(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS operations(
    id INT AUTO_INCREMENT PRIMARY KEY,
    season VARCHAR(10) NOT NULL,
    type ENUM('expense', 'income') NOT NULL,
    title VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    operation_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_operations_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT
);



INSERT IGNORE INTO categories (id, name) VALUES
  (1, 'Raw Materials & Supplies'),
  (2, 'Fuel & Maintenance'),
  (3, 'External Services'),
  (4, 'Equipment & Repairs');


INSERT INTO operations (season, type, title, category_id, quantity, unit, unit_price, total_amount, operation_date) VALUES
  ('2025', 'expense', 'Diesel fuel bulk delivery', 2, 250.00, 'l', 6.40, 1600.00, '2025-05-12'),
  ('2025', 'income', 'Seasonal harvest batch sale', 1, 120.00, 'kg', 45.00, 5400.00, '2025-08-20'),
  ('2026', 'expense', 'Hydraulic pump servicing', 4, 4.00, 'hrs', 180.00, 720.00, '2026-03-10'),
  ('2026', 'expense', 'Packaging containers set', 1, 80.00, 'pcs', 12.50, 1000.00, '2026-04-02'),
  ('2026', 'income', 'Q2 B2B distribution contract', 3, 1.00, 'pcs', 8200.00, 8200.00, '2026-05-15');