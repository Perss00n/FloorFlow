INSERT INTO customers (name)
VALUES
    ('Nordic Construction'),
    ('West Coast Flooring'),
    ('Oakwood Interiors');

INSERT INTO articles (name)
VALUES
    ('Oak Flooring'),
    ('Vinyl Flooring'),
    ('Laminate Flooring'),
    ('Floor Adhesive'),
    ('Skirting Board');

INSERT INTO orders (customer_id, order_date)
VALUES
    (1, '2026-10-01'),
    (1, '2026-10-15'),
    (2, '2026-10-05'),
    (2, '2026-11-02'),
    (3, '2026-11-10');

INSERT INTO order_items (order_id, article_id, quantity, unit_price)
VALUES
    (1, 1, 20, 350.00),
    (1, 4, 5, 120.00),
    (2, 1, 30, 375.00),
    (2, 5, 15, 85.00),
    (3, 2, 40, 250.00),
    (3, 4, 10, 120.00),
    (4, 3, 25, 180.00),
    (4, 5, 20, 85.00),
    (5, 1, 15, 375.00),
    (5, 4, 3, 120.00);