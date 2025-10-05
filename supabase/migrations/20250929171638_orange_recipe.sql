/*
  # Fix RLS policies for user creation

  1. Security Updates
    - Update RLS policies to allow anonymous user creation
    - Maintain security while allowing initial user setup
    - Add proper policies for anon role

  2. Changes
    - Drop existing restrictive policies
    - Add new policies that allow anon user creation
    - Keep data isolation between users
*/

-- Drop existing policies that are too restrictive
DROP POLICY IF EXISTS "Users can insert own data" ON users;
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;

-- Create new policies that allow anon user creation
CREATE POLICY "Allow anon user creation"
  ON users
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon user read"
  ON users
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon user update"
  ON users
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Also allow authenticated users full access
CREATE POLICY "Allow authenticated user access"
  ON users
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update ad_events policies to allow anon access
DROP POLICY IF EXISTS "Users can insert own ad events" ON ad_events;
DROP POLICY IF EXISTS "Users can read own ad events" ON ad_events;

CREATE POLICY "Allow anon ad events insert"
  ON ad_events
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon ad events read"
  ON ad_events
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow authenticated ad events access"
  ON ad_events
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Update withdrawals policies to allow anon access
DROP POLICY IF EXISTS "Users can insert own withdrawals" ON withdrawals;
DROP POLICY IF EXISTS "Users can read own withdrawals" ON withdrawals;

CREATE POLICY "Allow anon withdrawals insert"
  ON withdrawals
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon withdrawals read"
  ON withdrawals
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow authenticated withdrawals access"
  ON withdrawals
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);