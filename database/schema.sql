-- ================================================================
-- Inventory Management — MySQL Schema
-- Demonstrates: DDL, indexes, constraints, stored procedure, view
-- ================================================================

CREATE DATABASE IF NOT EXISTS inventory_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE inventory_db;

-- ── Categories ────────────────────────────────────────────
CREATE TABLE categories (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT         NOT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Products ─────────────────────────────────────────────
CREATE TABLE products (
    id          BIGINT          AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)    NOT NULL,
    sku         VARCHAR(20)     NOT NULL UNIQUE,
    description TEXT            NOT NULL,
    price       DECIMAL(12,2)   NOT NULL CHECK (price > 0),
    quantity    INT             NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    image_url   VARCHAR(500),
    category_id BIGINT          NOT NULL,
    created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_product_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Indexes ──────────────────────────────────────────────
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_sku      ON products(sku);
CREATE INDEX idx_products_name     ON products(name);

-- ── View: inventory summary ──────────────────────────────
CREATE OR REPLACE VIEW v_inventory_summary AS
SELECT
    c.id           AS category_id,
    c.name         AS category_name,
    COUNT(p.id)    AS product_count,
    COALESCE(SUM(p.quantity), 0)            AS total_units,
    COALESCE(SUM(p.price * p.quantity), 0)  AS total_value
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.id, c.name;

-- ── View: low-stock alert ────────────────────────────────
CREATE OR REPLACE VIEW v_low_stock AS
SELECT p.id, p.name, p.sku, p.quantity, p.price, c.name AS category_name
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.quantity <= 10
ORDER BY p.quantity ASC;

-- ── Stored Procedure: restock product ────────────────────
DELIMITER //
CREATE PROCEDURE sp_restock_product(
    IN p_product_id BIGINT,
    IN p_add_qty    INT
)
BEGIN
    DECLARE current_qty INT;

    SELECT quantity INTO current_qty
    FROM products WHERE id = p_product_id;

    IF current_qty IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Product not found';
    END IF;

    UPDATE products
    SET quantity = quantity + p_add_qty
    WHERE id = p_product_id;

    SELECT id, name, sku, quantity AS new_quantity
    FROM products WHERE id = p_product_id;
END //
DELIMITER ;

-- ── Seed Data ────────────────────────────────────────────
INSERT INTO categories (name, description) VALUES
    ('Electronics',  'Electronic devices and accessories'),
    ('Furniture',    'Office and home furniture'),
    ('Stationery',   'Paper products and writing tools');

INSERT INTO products (name, sku, description, price, quantity, image_url, category_id) VALUES
    ('Wireless Mouse',      'WM-001', 'Ergonomic wireless mouse',       29.99,  45, '', 1),
    ('Mechanical Keyboard', 'MK-002', 'RGB mechanical keyboard',        89.99,  12, '', 1),
    ('USB-C Hub',           'UH-003', '7-in-1 USB-C hub',               49.99,   0, '', 1),
    ('Standing Desk Mat',   'SD-004', 'Anti-fatigue standing desk mat',  39.99,   8, '', 2),
    ('Monitor Arm',         'MA-005', 'Adjustable monitor arm',         119.99,   3, '', 2),
    ('Notebook Pack',       'NP-006', 'Set of 5 notebooks',             12.99, 100, '', 3);

-- ── Sample Queries ───────────────────────────────────────
-- (kept here for reference / interview discussion)

-- 1. Inventory summary per category
-- SELECT * FROM v_inventory_summary;

-- 2. Low-stock items
-- SELECT * FROM v_low_stock;

-- 3. Restock a product
-- CALL sp_restock_product(3, 25);

-- 4. Search products by keyword
-- SELECT * FROM products WHERE LOWER(name) LIKE '%mouse%';
