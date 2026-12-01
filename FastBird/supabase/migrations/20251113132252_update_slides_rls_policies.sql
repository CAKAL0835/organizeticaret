/*
  # Update Slides RLS Policies

  1. Changes
    - Drop existing restrictive RLS policies
    - Add more permissive policies that allow anonymous updates
    - This is needed for admin panel to work without authentication

  2. Security Note
    - In production, you should implement proper authentication
    - For now, allowing anon role to manage slides for demo purposes
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can insert slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can update slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can delete slides" ON slides;

-- Create new permissive policies for anon role
CREATE POLICY "Anyone can insert slides"
  ON slides FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update slides"
  ON slides FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete slides"
  ON slides FOR DELETE
  TO anon
  USING (true);

-- Also keep policies for authenticated users
CREATE POLICY "Authenticated users can insert slides"
  ON slides FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update slides"
  ON slides FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete slides"
  ON slides FOR DELETE
  TO authenticated
  USING (true);