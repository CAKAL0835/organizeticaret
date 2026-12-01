/*
  # Update Campaigns RLS Policies

  1. Changes
    - Drop existing restrictive RLS policies
    - Add more permissive policies that allow anonymous updates
    - This is needed for admin panel to work without authentication

  2. Security Note
    - In production, you should implement proper authentication
    - For now, allowing anon role to manage campaigns for demo purposes
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can insert campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can update campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can delete campaigns" ON campaigns;

-- Create new permissive policies for anon role
CREATE POLICY "Anyone can insert campaigns"
  ON campaigns FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update campaigns"
  ON campaigns FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete campaigns"
  ON campaigns FOR DELETE
  TO anon
  USING (true);

-- Also keep policies for authenticated users
CREATE POLICY "Authenticated users can insert campaigns"
  ON campaigns FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update campaigns"
  ON campaigns FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete campaigns"
  ON campaigns FOR DELETE
  TO authenticated
  USING (true);