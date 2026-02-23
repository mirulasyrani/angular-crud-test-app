-- seed data for H2 dev profile
INSERT INTO categories (id, name, description) VALUES
    (1, 'Electronics',  'Electronic devices and accessories'),
    (2, 'Furniture',    'Office and home furniture'),
    (3, 'Stationery',   'Paper products and writing tools');

INSERT INTO products (id, name, sku, description, price, quantity, image_url, category_id) VALUES
    (1, 'Wireless Mouse',      'WM-001', 'Ergonomic wireless mouse',       29.99,  45, '', 1),
    (2, 'Mechanical Keyboard', 'MK-002', 'RGB mechanical keyboard',        89.99,  12, '', 1),
    (3, 'USB-C Hub',           'UH-003', '7-in-1 USB-C hub',               49.99,   0, '', 1),
    (4, 'Standing Desk Mat',   'SD-004', 'Anti-fatigue standing desk mat',  39.99,   8, '', 2),
    (5, 'Monitor Arm',         'MA-005', 'Adjustable monitor arm',         119.99,   3, '', 2),
    (6, 'Notebook Pack',       'NP-006', 'Set of 5 notebooks',             12.99, 100, '', 3);
