-- =============================================================================
-- TRACE VINSA 104 PRICING LOGIC
-- =============================================================================

DO $$
DECLARE
    v_order_id UUID;
    v_sku TEXT := 'VINSA_104';
    v_uom TEXT := 'CARTON';
    v_qty NUMERIC := 1;
    v_result JSON;
BEGIN
    -- Get latest order
    SELECT id INTO v_order_id FROM orders ORDER BY created_at DESC LIMIT 1;
    
    RAISE NOTICE '--- TRACING ADD ITEM for % ---', v_sku;
    
    -- Call Function (using the one we updated)
    v_result := add_order_item_priced_v2(v_order_id, v_sku, v_uom, v_qty);
    
    RAISE NOTICE 'Result: %', v_result;

EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error Captured: % %', SQLERRM, SQLSTATE;
END $$;
