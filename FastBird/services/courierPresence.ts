import { Platform } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { dispatchService } from './dispatch';
import { getCurrentCoords } from '../utils/geo';

/**
 * Kuryenin "çevrimiçi" durumu: çevrimiçiyken konumu sunucuya düzenli gönderilir,
 * böylece eşleştirme algoritması onu en yakın kuryeler arasında sıralayabilir.
 */

const STORAGE_KEY = 'courierOnline';
export const OFFER_CHANNEL_ID = 'courier-offers';

let online = false;
let watcher: Location.LocationSubscription | null = null;
const listeners = new Set<(online: boolean) => void>();

function emit() {
  listeners.forEach((l) => l(online));
}

export async function setupOfferNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(OFFER_CHANNEL_ID, {
      name: 'Kurye Talepleri',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'fastbird_offer.wav',
      vibrationPattern: [0, 500, 250, 500],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

async function getPushToken(): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let status = existing;
    if (existing !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    if (status !== 'granted') return null;

    await setupOfferNotificationChannel();

    const projectId =
      (Constants.expoConfig?.extra as any)?.eas?.projectId ?? (Constants as any).easConfig?.projectId;
    const token = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return token.data;
  } catch (e) {
    console.log('Push token alınamadı:', e);
    return null;
  }
}

async function startWatching() {
  watcher?.remove();
  watcher = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 30_000, distanceInterval: 50 },
    (pos) => {
      dispatchService
        .updateLocation(pos.coords.latitude, pos.coords.longitude)
        .catch((e) => console.log('Konum gönderilemedi:', e));
    },
  );
}

export const courierPresence = {
  isOnline: () => online,

  subscribe(listener: (online: boolean) => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Çevrimiçi ol. Başarısızsa nedeni döner. */
  async goOnline(): Promise<{ ok: boolean; reason?: string }> {
    const coords = await getCurrentCoords();
    const pushToken = await getPushToken();
    const res = await dispatchService.setOnline(true, coords, pushToken);
    if (!res.ok) return res;

    await startWatching();
    online = true;
    await AsyncStorage.setItem(STORAGE_KEY, 'true');
    emit();
    return { ok: true };
  },

  async goOffline() {
    watcher?.remove();
    watcher = null;
    online = false;
    await AsyncStorage.setItem(STORAGE_KEY, 'false');
    emit();
    try {
      await dispatchService.setOnline(false);
    } catch (e) {
      console.log('Çevrimdışı yapılamadı:', e);
    }
  },

  /** Uygulama açılışında: kurye en son çevrimiçiyse tekrar çevrimiçi ol. */
  async resumeIfOnline() {
    if (online) return;
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved === 'true') {
      try {
        const res = await this.goOnline();
        if (!res.ok) await AsyncStorage.setItem(STORAGE_KEY, 'false');
      } catch (e) {
        console.log('Çevrimiçi duruma dönülemedi:', e);
      }
    }
  },

  /** Oturum kapandığında yerel durumu temizle. */
  reset() {
    watcher?.remove();
    watcher = null;
    online = false;
    emit();
  },
};
