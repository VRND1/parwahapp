const { Client } = require('pg');
require('dotenv').config({ path: '.env' });

async function run() {
    const connectionString = process.env.DATABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.replace('https://', 'postgres://postgres:').replace('.supabase.co', '.supabase.co:5432/postgres');

    if (!process.env.DATABASE_URL) {
        console.error("Please add a DATABASE_URL to your .env file containing the direct PostgreSQL connection string (e.g. postgresql://postgres.xxxx:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres).");
        process.exit(1);
    }

    const client = new Client({ connectionString });

    try {
        await client.connect();
        const res = await client.query(`SELECT table_name FROM information_schema.columns WHERE column_name = 'name' AND table_schema = 'public'`);
        console.log('Tables with column "name":', JSON.stringify(res.rows, null, 2));

        const res2 = await client.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'customer_inventory' AND table_schema = 'public'`);
        console.log('Columns in customer_inventory:', JSON.stringify(res2.rows, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
run();
