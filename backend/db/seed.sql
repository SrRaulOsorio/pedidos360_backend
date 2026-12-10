USE pedidos360;

-- Usuarios (passwords de referencia)
-- admin@pedidos360.com      / Admin123!
-- soporte@pedidos360.com    / Soporte123!
-- cliente@pedidos360.com    / Cliente123!
INSERT INTO users (id, name, email, password_hash, role, is_active) VALUES
(1, 'Admin PEDIDOS360', 'admin@pedidos360.com', '$2b$12$dMjaHiAU.nAQnDRWtnLXJuqPIyb4JeOyAzeDAf07GmtKGvFAfjXi6', 'admin', 1),
(2, 'Soporte PEDIDOS360', 'soporte@pedidos360.com', '$2b$12$CVOPnCR9kCf5BF3qdI5/N.Ab4kMc2Fh9G1QxCM.KD95LKY04B45XG', 'soporte', 0),
(3, 'Cliente Demo', 'cliente@pedidos360.com', '$2b$12$LDNOoLWzk7Id7oHpEPrz4u9Y0axKMNHgwNJMvFGrAqYwTx1QT0SPG', 'cliente', 1);

-- Categorías
INSERT INTO categories (id, name, description, is_active) VALUES
(1, 'Bebidas', 'Bebidas y refrescos', 1),
(2, 'Snacks', 'Snacks y pasabocas', 1),
(3, 'Aseo', 'Productos de aseo', 1);

-- Productos (stock variado para pruebas)
INSERT INTO products (id, category_id, name, sku, price, stock, is_active) VALUES
(1, 1, 'Gaseosa 1.5L', 'BEB-001', 5500.00, 25, 1),
(2, 1, 'Agua 600ml', 'BEB-002', 2500.00, 0, 1),      -- sin stock (caso TKT-02)
(3, 2, 'Papas Fritas 150g', 'SNK-001', 4200.00, 40, 1),
(4, 2, 'Galletas Chocolate', 'SNK-002', 3200.00, 15, 1),
(5, 3, 'Jabón Líquido', 'ASE-001', 9800.00, 10, 0);    -- inactivo (caso TKT-02)

-- Pedido de ejemplo (consistente)
INSERT INTO orders (id, user_id, status, total, notes) VALUES
(1, 3, 'pendiente', 9700.00, 'Pedido de ejemplo seed');

INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, subtotal) VALUES
(1, 1, 1, 1, 5500.00, 5500.00),
(2, 1, 3, 1, 4200.00, 4200.00);
