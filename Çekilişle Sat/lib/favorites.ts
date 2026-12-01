import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'favorites_v1';

// Kalp ikonuyla işaretlenen çekilişler cihazda saklanır. Ekran her odaklandığında yeniden okunur.
export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.getItem(KEY)
        .then((value) => {
          if (active) setIds(value ? (JSON.parse(value) as string[]) : []);
        })
        .catch(() => {
          if (active) setIds([]);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setIds([]);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  return { ids, toggle, clear };
}
