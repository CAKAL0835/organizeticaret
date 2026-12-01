/*
  # Add Admin Profile Read Policy

  ## Overview
  Adds a Row Level Security policy to allow admin users to read all profiles
  for administrative purposes.

  ## Changes
  - New RLS policy: Admins can read all profiles from the profiles table
  - This allows admin panel to display user lists and manage users
  - Non-admin users still can only read their own profiles

  ## Security
  - Uses CHECK constraint to verify user_type is 'admin'
  - Policy is scoped to authenticated users only
  - Maintains data privacy for non-admin access
*/

-- Check if policy already exists to avoid duplicate
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Admins can read all profiles'
  ) THEN
    CREATE POLICY "Admins can read all profiles"
      ON profiles
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() AND user_type = 'admin'
        )
      );
  END IF;
END $$;