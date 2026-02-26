-- ============================================================================
-- Migration: Create rate_limits table
-- 
-- Used for API rate limiting across serverless and persistent hosting.
--
-- Run this SQL in the Supabase SQL Editor (Dashboard → SQL Editor → New Query).
-- ============================================================================

CREATE TABLE IF NOT EXISTS rate_limits (
    key text PRIMARY KEY,
    count int NOT NULL DEFAULT 0,
    window_start timestamptz NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS but allow everything for service_role
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow service role full access to rate_limits" ON rate_limits USING (true) WITH CHECK (true);
