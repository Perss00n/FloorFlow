INSERT INTO customers (name, email, phone)
VALUES
    ('Maple Property Group', 'projects@maple-property.example', '+46 70 000 00 01'),
    ('Emma Carter', 'emma.carter@example.com', '+46 70 000 00 02'),
    ('Northside Cafe', 'owner@northside-cafe.example', '+46 70 000 00 03'),
    ('Harbor Office Studio', 'facilities@harbor-office.example', '+46 70 000 00 04'),
    ('Daniel Brooks', 'daniel.brooks@example.com', '+46 70 000 00 05');


INSERT INTO articles (name, article_number, unit)
VALUES
    ('Engineered oak flooring, 14 mm', 'OAK-ENG-14', 'm²'),
    ('Vinyl flooring', 'VINYL-01', 'm²'),
    ('Laminate flooring', 'LAM-01', 'm²'),
    ('Wood flooring adhesive, 15 kg bucket', 'ADH-WOOD-15', 'pcs'),
    ('White skirting board, 2.4 m length', 'SKIRT-WHITE-24', 'pcs'),
    ('Flooring installation labor', 'LAB-INSTALL', 'hours'),
    ('Carpet tiles', 'CARPET-TILE', 'm²'),
    ('Floor underlay', 'UNDERLAY-01', 'm²'),
    ('Floor leveling compound, 20 kg', 'LEVEL-20', 'pcs'),
    ('Floor removal labor', 'LAB-REMOVE', 'hours');


INSERT INTO orders (customer_id, order_number, order_date, status)
VALUES
    (1, 'FF-2026-001', '2026-01-12', 'Completed'),
    (3, 'FF-2026-002', '2026-01-22', 'Completed'),
    (2, 'FF-2026-003', '2026-02-04', 'Completed'),
    (4, 'FF-2026-004', '2026-02-10', 'Completed'),
    (5, 'FF-2026-005', '2026-02-18', 'Completed'),
    (1, 'FF-2026-006', '2026-03-03', 'Completed'),
    (3, 'FF-2026-007', '2026-03-14', 'Cancelled'),
    (4, 'FF-2026-008', '2026-03-25', 'Pending'),
    (2, 'FF-2026-009', '2026-04-01', 'Pending'),
    (5, 'FF-2026-010', '2026-04-08', 'Pending');


INSERT INTO order_items (order_id, article_id, quantity, unit_price)
VALUES
    -- FF-2026-001
    (1, 1, 85.50, 590.00),
    (1, 4, 8, 749.00),
    (1, 5, 35, 129.00),
    (1, 6, 32, 620.00),

    -- FF-2026-002
    (2, 2, 48.00, 349.00),
    (2, 9, 6, 289.00),
    (2, 6, 18, 620.00),

    -- FF-2026-003
    (3, 1, 22.50, 590.00),
    (3, 4, 2, 749.00),
    (3, 5, 10, 129.00),
    (3, 6, 9.50, 620.00),

    -- FF-2026-004
    (4, 7, 120.00, 289.00),
    (4, 9, 12, 289.00),
    (4, 6, 36, 620.00),

    -- FF-2026-005
    (5, 3, 38.50, 249.00),
    (5, 8, 38.50, 49.00),
    (5, 5, 18, 129.00),
    (5, 6, 12, 620.00),

    -- FF-2026-006
    (6, 2, 64.00, 349.00),
    (6, 9, 8, 289.00),
    (6, 10, 12, 520.00),
    (6, 6, 24, 620.00),

    -- FF-2026-007
    (7, 1, 42.00, 590.00),
    (7, 4, 4, 749.00),
    (7, 6, 16, 620.00),

    -- FF-2026-008
    (8, 7, 75.00, 289.00),
    (8, 9, 7, 289.00),
    (8, 6, 24, 620.00),

    -- FF-2026-009
    (9, 1, 32.50, 590.00),
    (9, 4, 3, 749.00),
    (9, 5, 14, 129.00),
    (9, 6, 14, 620.00),

    -- FF-2026-010
    (10, 3, 45.50, 249.00),
    (10, 8, 45.50, 49.00),
    (10, 5, 20, 129.00),
    (10, 10, 8, 520.00),
    (10, 6, 16, 620.00);