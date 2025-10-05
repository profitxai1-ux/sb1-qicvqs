/*
  # Fix anonymous access for users table

  1. Security Changes
    - Update RLS policies to allow anonymous access for mock user
    - Allow anonymous users to read, create, and update mock user data
    - Maintain security for other operations

  2. Policy Updates
    - Allow anon role to access user_123 specifically
    - Allow anon role to create and update user_123 data
    - Allow anon role to access ad_events and withdrawals for user_123
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Allow anon user creation" ON users;
DROP POLICY IF EXISTS "Allow anon user read" ON users;
DROP POLICY IF EXISTS "Allow anon user update" ON users;

-- Create more specific policies for mock user access
CREATE POLICY "Allow anon access to mock user"
  ON users
  FOR ALL
  TO anon
  USING (id = 'user_123')
  WITH CHECK (id = 'user_123');

-- Update ad_events policies
DROP POLICY IF EXISTS "Allow anon ad events insert" ON ad_events;
DROP POLICY IF EXISTS "Allow anon ad events read" ON ad_events;

CREATE POLICY "Allow anon ad events for mock user"
  ON ad_events
  FOR ALL
  TO anon
  USING (user_id = 'user_123')
  WITH CHECK (user_id = 'user_123');

-- Update withdrawals policies
DROP POLICY IF EXISTS "Allow anon withdrawals insert" ON withdrawals;
DROP POLICY IF EXISTS "Allow anon withdrawals read" ON withdrawals;

CREATE POLICY "Allow anon withdrawals for mock user"
  ON withdrawals
  FOR ALL
  TO anon
  USING (user_id = 'user_123')
  WITH CHECK (user_id = 'user_123');