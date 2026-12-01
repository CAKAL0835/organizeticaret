import { ImageSourcePropType } from 'react-native';
import { Smartphone, Car, Bike, Home, Laptop, Package, Dumbbell, Shirt, LucideIcon } from 'lucide-react-native';

// Kategori anahtarları veritabanındaki listings.category ile birebir aynı olmalı (004_categories.sql).
// image: Kategoriler ekranındaki görsel (ekran görüntüsünden kırpıldı). Görseli olmayanlar ikon kullanır.
export const CATEGORIES: readonly {
  key: string;
  label: string;
  Icon: LucideIcon;
  image?: ImageSourcePropType;
}[] = [
  { key: 'telefon', label: 'Telefon', Icon: Smartphone, image: require('@/assets/images/ref/cat-telefon.png') },
  { key: 'otomobil', label: 'Otomobil', Icon: Car, image: require('@/assets/images/ref/cat-otomobil.png') },
  { key: 'motosiklet', label: 'Motosiklet', Icon: Bike, image: require('@/assets/images/ref/cat-motosiklet.png') },
  { key: 'konut', label: 'Konut', Icon: Home, image: require('@/assets/images/ref/cat-konut.png') },
  { key: 'elektronik', label: 'Elektronik', Icon: Laptop, image: require('@/assets/images/ref/cat-elektronik.png') },
  { key: 'ev-yasam', label: 'Ev & Yaşam', Icon: Package, image: require('@/assets/images/ref/cat-evyasam.png') },
  { key: 'spor', label: 'Spor & Outdoor', Icon: Dumbbell, image: require('@/assets/images/ref/cat-spor.png') },
  { key: 'moda', label: 'Moda', Icon: Shirt },
  { key: 'diger', label: 'Diğer Ürünler', Icon: Package },
];

export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export function categoryLabel(key: string): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? 'Diğer Ürünler';
}

// İlanın kendi fotoğrafı yoksa kategorinin görseli kullanılır.
export function categoryImage(key: string): ImageSourcePropType | undefined {
  return CATEGORIES.find((c) => c.key === key)?.image;
}
