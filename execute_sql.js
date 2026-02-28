const { Client } = require('pg');
const fs = require('fs');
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
        const sql = fs.readFileSync('database/get_dashboard_summary_rpc.sql', 'utf8');
        await client.query(sql);
        console.log("Successfully created get_dashboard_summary RPC!");
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
run();
