/*
  # Add Admin User Type to Profiles

  ## Overview
  Extends the user_type field in the profiles table to include 'admin' as a valid option.
  This allows administrators to be properly identified in the system.

  ## Changes
  1. Modifications
    - Update CHECK constraint on `user_type` to allow 'admin' value
    - Previous values: 'business', 'courier'
    - New values: 'business', 'courier', 'admin'

  ## Security
  - No RLS policy changes needed
  - Existing policies remain unchanged
*/

-- Drop the existing CHECK constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

-- Add new CHECK constraint with 'admin' included
ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check 
  CHECK (user_type IN ('business', 'courier', 'admin'));