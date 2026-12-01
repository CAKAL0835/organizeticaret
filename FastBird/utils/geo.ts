import * as Location from 'expo-location';

export interface Coords {
  lat: number;
  lng: number;
}

export async function ensureLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

/** Cihazın şu anki konumu. İzin verilmezse hata fırlatır. */
export async function getCurrentCoords(): Promise<Coords> {
  if (!(await ensureLocationPermission())) {
    // Arayüz bu kodu kullanıcının dilindeki mesaja çevirir
    throw new Error('location_denied');
  }
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { lat: pos.coords.latitude, lng: pos.coords.longitude };
}

/** Adres metnini koordinata çevirir. Bulunamazsa null döner. */
export async function geocodeAddress(address: string): Promise<Coords | null> {
  try {
    const results = await Location.geocodeAsync(address);
    if (results.length > 0) {
      return { lat: results[0].latitude, lng: results[0].longitude };
    }
  } catch (e) {
    console.log('Geocode failed:', e);
  }
  return null;
}

/** Koordinatı okunabilir adrese çevirir. Bulunamazsa null döner. */
export async function reverseGeocode(coords: Coords): Promise<string | null> {
  try {
    const [r] = await Location.reverseGeocodeAsync({ latitude: coords.lat, longitude: coords.lng });
    if (r) {
      const parts = [r.street, r.streetNumber && `No: ${r.streetNumber}`, r.district, r.subregion, r.city]
        .filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }
  } catch (e) {
    console.log('Reverse geocode failed:', e);
  }
  return null;
}
