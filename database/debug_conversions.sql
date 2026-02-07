-- Check UOM Conversions for Magic Cell AA Battery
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
WHERE p.product_name LIKE '%Magic Cell%'
ORDER BY u_from.code;
