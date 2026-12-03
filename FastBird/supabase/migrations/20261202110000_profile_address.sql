/*
  # Profile sokak ve bina bilgisi

  Kayıt formu sabit adresli işletmeden sokak ve bina no istiyordu ama bu bilgiler
  hiçbir yere kaydedilmiyordu. "Adresimden kurye çağır" bu bilgileri kullanır.

  Uygulama bu sütunlar yokken de çalışır (onlarsız kaydeder); ama bu dosya
  çalıştırılana kadar sokak/bina bilgisi saklanmaz.
*/
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS street text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS building_number text;
