require('dotenv').config({ path: '.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRealtime() {
    console.log('Connecting to realtime channel...');

    let received = false;

    const channel = supabase.channel('test-channel')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, payload => {
            console.log('🔥 REALTIME EVENT RECEIVED:', payload);
            received = true;
        })
        .subscribe(async (status) => {
            console.log('Channel status:', status);
            if (status === 'SUBSCRIBED') {
                console.log('Fetching an active order to update...');
                const { data: orders } = await supabase.from('orders').select('id, updated_at').limit(1);
                if (orders && orders.length > 0) {
                    const orderId = orders[0].id;
                    console.log(`Updating order ${orderId} modified timestamp...`);

                    await supabase.from('orders').update({ updated_at: new Date().toISOString() }).eq('id', orderId);
                    console.log('Update sent. Waiting for event...');

                    setTimeout(() => {
                        if (!received) {
                            console.log('❌ REALTIME FAILURE: No event received. Realtime is likely NOT ENABLED for the "orders" table in the Supabase Dashboard.');
                        }
                        process.exit(received ? 0 : 1);
                    }, 4000);
                } else {
                    console.log('No orders to update.');
                    process.exit(0);
                }
            }
        });
}
testRealtime();
