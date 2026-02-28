import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: '.env.local' });
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    dotenv.config({ path: '.env' });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixDuplicates() {
    console.log('Fetching inventory items...');
    const { data: inventoryItems, error } = await supabase
        .from('inventory_items')
        .select('*');

    if (error) {
        console.error('Error fetching inventory:', error);
        process.exit(1);
    }

    // Group by SKU first, then product_name if sku is missing
    const groups = new Map();

    for (const item of inventoryItems) {
        const key = (item.sku || item.product_name || '').trim();
        if (!key) continue;

        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key).push(item);
    }

    let totalMerged = 0;
    let totalDeleted = 0;

    for (const [key, items] of groups.entries()) {
        if (items.length > 1) {
            console.log(`Found ${items.length} duplicates for ${key}`);

            // Keep the one with the latest updated_at or the largest quantity
            items.sort((a, b) => new Date(b.updated_at || b.created_at || 0).getTime() - new Date(a.updated_at || a.created_at || 0).getTime());

            const primaryItem = items[0];
            const itemsToDelete = items.slice(1);

            let totalQuantity = primaryItem.quantity || 0;
            for (const item of itemsToDelete) {
                totalQuantity += (item.quantity || 0);
            }

            console.log(`Updating primary item ${primaryItem.id} with total quantity ${totalQuantity}...`);
            const { error: updateError } = await supabase
                .from('inventory_items')
                .update({ quantity: totalQuantity })
                .eq('id', primaryItem.id);

            if (updateError) {
                console.error(`Failed to update primary item for ${key}:`, updateError);
                continue;
            }

            for (const item of itemsToDelete) {
                console.log(`Deleting duplicate item ${item.id}...`);
                const { error: deleteError } = await supabase
                    .from('inventory_items')
                    .delete()
                    .eq('id', item.id);

                if (deleteError) {
                    console.error(`Failed to delete duplicate ${item.id}:`, deleteError);
                } else {
                    totalDeleted++;
                }
            }

            totalMerged++;
        }
    }

    console.log(`Done! Merged ${totalMerged} groups, deleted ${totalDeleted} duplicates.`);
}

fixDuplicates();
