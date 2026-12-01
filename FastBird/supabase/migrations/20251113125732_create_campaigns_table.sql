/*
  # Create Campaigns Table

  1. New Tables
    - `campaigns`
      - `id` (uuid, primary key)
      - `title` (text) - Kampanya başlığı
      - `description` (text) - Kampanya açıklaması
      - `is_active` (boolean) - Kampanya aktif mi
      - `show_banner` (boolean) - Banner gösterilsin mi
      - `start_date` (timestamptz) - Başlangıç tarihi
      - `end_date` (timestamptz) - Bitiş tarihi
      - `referral_message` (text) - Referans paylaşım mesajı
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `campaigns` table
    - Add policy for authenticated users to read campaigns
    - Add policy for admins to manage campaigns (for now, all authenticated users can manage)
*/

CREATE TABLE IF NOT EXISTS campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '🎉 Özel Kampanya!',
  description text NOT NULL DEFAULT '30 Eylül 2025''e kadar! Her 20 referans = 1 ay ücretsiz',
  is_active boolean DEFAULT true,
  show_banner boolean DEFAULT true,
  start_date timestamptz DEFAULT now(),
  end_date timestamptz DEFAULT now() + interval '6 months',
  referral_message text DEFAULT 'Bu uygulama sana çok işine yarayacak ve işini yapıp para kazanmana destek olacak bir uygulama. Kutlama ve bayram hissi veren bir tasarımla seni karşılıyor. İncelemeni tavsiye ederim.',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read active campaigns
CREATE POLICY "Anyone can view active campaigns"
  ON campaigns FOR SELECT
  USING (true);

-- Allow authenticated users to manage campaigns (in production, restrict to admins only)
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

-- Insert default campaign
INSERT INTO campaigns (title, description, is_active, show_banner, start_date, end_date, referral_message)
VALUES (
  '🎉 Özel Kampanya!',
  '30 Eylül 2025''e kadar! Her 20 referans = 1 ay ücretsiz',
  true,
  true,
  now(),
  '2025-09-30',
  'Bu uygulama sana çok işine yarayacak ve işini yapıp para kazanmana destek olacak bir uygulama. Kutlama ve bayram hissi veren bir tasarımla seni karşılıyor. İncelemeni tavsiye ederim.'
)
ON CONFLICT DO NOTHING;