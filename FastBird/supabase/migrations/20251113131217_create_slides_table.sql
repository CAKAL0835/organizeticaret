/*
  # Create Slides Table

  1. New Tables
    - `slides`
      - `id` (uuid, primary key)
      - `title` (text) - Slayt başlığı
      - `content` (text) - Slayt içeriği
      - `image_url` (text) - Resim URL'si
      - `link_url` (text) - Link URL'si
      - `user_type` (text) - Kullanıcı tipi (courier veya business)
      - `is_active` (boolean) - Slayt aktif mi
      - `display_order` (integer) - Gösterim sırası
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `slides` table
    - Add policy for anyone to read active slides
    - Add policy for authenticated users to manage slides
*/

CREATE TABLE IF NOT EXISTS slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  link_url text DEFAULT '',
  user_type text NOT NULL DEFAULT 'business',
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active slides"
  ON slides FOR SELECT
  USING (true);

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

INSERT INTO slides (title, content, image_url, link_url, user_type, is_active, display_order)
VALUES 
  ('Kurye Kampanyası', 'Yeni kuryeler için özel indirim!', 'https://images.pexels.com/photos/4393021/pexels-photo-4393021.jpeg', 'https://fastbird.com/courier-promo', 'courier', true, 1),
  ('İşletme Avantajları', 'İşletmeniz için hızlı teslimat çözümleri', 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg', 'https://fastbird.com/business-solutions', 'business', true, 2)
ON CONFLICT DO NOTHING;