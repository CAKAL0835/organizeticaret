import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cihazda tutulan kullanıcı tercihleri (Ayarlar ekranından değişir, ilgili ekranlar okur).
export const PREF_ANNOUNCEMENTS = 'pref_announcements_v1'; // '0' = genel duyuruları gizle
export const PREF_WARNING_DISMISSED = 'warning_dismissed_v1'; // '1' = açılış uyarısı gösterilmez (ana sayfa okur)

// Ekran her odaklandığında değeri yeniden okur; Ayarlar'da yapılan değişiklik diğer ekranlara yansır.
export function useBooleanPref(key: string, defaultValue: boolean) {
  const [value, setValue] = useState(defaultValue);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.getItem(key)
        .then((stored) => {
          if (active && stored !== null) setValue(stored === '1');
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [key])
  );

  const set = useCallback(
    (next: boolean) => {
      setValue(next);
      AsyncStorage.setItem(key, next ? '1' : '0').catch(() => {});
    },
    [key]
  );

  return { value, set };
}
