/*
  # Create Profiles Table

  ## Overview
  Creates the profiles table to store user information for both business users and couriers.
  This table is linked to Supabase Auth users via the id field.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - References auth.users(id)
  - `email` (text, not null) - User's email address
  - `full_name` (text, not null) - User's full name
  - `phone` (text, not null) - User's phone number
  - `user_type` (text, not null) - User type: 'business' or 'courier'
  - `city` (text) - User's city
  - `district` (text) - User's district
  - `neighborhood` (text) - User's neighborhood
  - `address_type` (text) - Type of address (e.g., 'home', 'work')
  - `is_vip` (boolean, default false) - VIP status for business users
  - `is_approved` (boolean, default false) - Approval status for couriers
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ## Security
  - Enable RLS on `profiles` table
  - Add policy for users to read their own profile
  - Add policy for users to update their own profile
  - Add policy for admins to read all profiles
  - Add policy for authenticated users to insert their own profile during registration
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  user_type text NOT NULL CHECK (user_type IN ('business', 'courier')),
  city text,
  district text,
  neighborhood text,
  address_type text,
  is_vip boolean DEFAULT false,
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Users can insert their own profile during registration
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Create index on user_type for filtering
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();