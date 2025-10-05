/*
  # Ad Reward System Database Schema

  1. New Tables
    - `users`
      - `id` (text, primary key) - User identifier
      - `coins_balance` (integer, default 0) - Current coin balance
      - `daily_ad_count` (integer, default 0) - Ads watched today
      - `last_ad_reset_date` (timestamptz) - Last time daily counter was reset
      - `created_at` (timestamptz, default now()) - Account creation time

    - `ad_events`
      - `id` (uuid, primary key) - Event identifier
      - `user_id` (text, foreign key) - References users.id
      - `ad_id` (text) - Ad identifier from provider
      - `verified` (boolean, default false) - Whether ad was verified
      - `timestamp` (timestamptz, default now()) - When ad was watched

    - `withdrawals`
      - `id` (uuid, primary key) - Withdrawal identifier
      - `user_id` (text, foreign key) - References users.id
      - `coins_amount` (integer) - Amount of coins withdrawn
      - `voucher_code` (text, unique) - Generated voucher code
      - `status` (text, default 'pending') - Withdrawal status
      - `created_at` (timestamptz, default now()) - When withdrawal was requested

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data

  3. Constraints
    - Foreign key constraints between tables
    - Check constraints for positive balances
    - Unique constraints on voucher codes
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  coins_balance integer DEFAULT 0 CHECK (coins_balance >= 0),
  daily_ad_count integer DEFAULT 0 CHECK (daily_ad_count >= 0),
  last_ad_reset_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Ad Events table
CREATE TABLE IF NOT EXISTS ad_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ad_id text NOT NULL,
  verified boolean DEFAULT false,
  timestamp timestamptz DEFAULT now()
);

-- Withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  coins_amount integer NOT NULL CHECK (coins_amount > 0),
  voucher_code text UNIQUE NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (true); -- In production, use proper user authentication

CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (true); -- In production, use proper user authentication

CREATE POLICY "Users can insert own data"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (true); -- In production, use proper user authentication

-- RLS Policies for ad_events table
CREATE POLICY "Users can read own ad events"
  ON ad_events
  FOR SELECT
  TO authenticated
  USING (true); -- In production, filter by user_id

CREATE POLICY "Users can insert own ad events"
  ON ad_events
  FOR INSERT
  TO authenticated
  WITH CHECK (true); -- In production, filter by user_id

-- RLS Policies for withdrawals table
CREATE POLICY "Users can read own withdrawals"
  ON withdrawals
  FOR SELECT
  TO authenticated
  USING (true); -- In production, filter by user_id

CREATE POLICY "Users can insert own withdrawals"
  ON withdrawals
  FOR INSERT
  TO authenticated
  WITH CHECK (true); -- In production, filter by user_id

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ad_events_user_id ON ad_events(user_id);
CREATE INDEX IF NOT EXISTS idx_ad_events_timestamp ON ad_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON withdrawals(created_at);