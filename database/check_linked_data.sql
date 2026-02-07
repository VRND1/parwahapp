-- Check if we can link Order -> Customer -> Customer Level
SELECT 
    o.id AS order_id, 
    c.name AS customer_name, 
    c.customer_level 
FROM orders o 
JOIN customers c ON o.customer_id = c.id 
ORDER BY o.created_at DESC 
LIMIT 5;
