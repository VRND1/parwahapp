-- 1. CHECK FOR TRIGGERS on order_items table
SELECT 
    event_object_table AS table_name, 
    trigger_name, 
    action_statement AS trigger_logic
FROM information_schema.triggers
WHERE event_object_table = 'order_items';

-- 2. CHECK CONVERSIONS for Hair Dye (to verify the 7041.60 vs 176.04 calculation)
SELECT 
  p.product_name,
  u_from.code as from_unit,
  u_to.code as to_unit,
  puc.conversion_factor,
  puc.multiplier
FROM product_uom_conversions puc
JOIN products p ON puc.product_id = p.id
JOIN uoms u_from ON puc.from_uom_id = u_from.id
JOIN uoms u_to ON puc.to_uom_id = u_to.id
WHERE p.product_name LIKE '%Hair Dye%'
ORDER BY u_from.code;
