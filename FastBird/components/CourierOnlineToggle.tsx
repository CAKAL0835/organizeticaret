import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../utils/supabase';
import { courierPresence } from '../services/courierPresence';
import { colors, fonts, radius } from '../constants/theme';
import { useI18n } from '../i18n';

/** Sadece kurye hesaplarında görünür. Çevrimiçiyken en yakın talepler bu kuryeye gelir. */
export default function CourierOnlineToggle() {
  const { t } = useI18n();
  const [isCourier, setIsCourier] = useState(false);
  const [online, setOnline] = useState(courierPresence.isOnline());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', data.user.id)
        .maybeSingle();
      setIsCourier(profile?.user_type === 'courier');
    });
    return courierPresence.subscribe(setOnline);
  }, []);

  if (!isCourier) return null;

  const toggle = async (value: boolean) => {
    setBusy(true);
    try {
      if (value) {
        const res = await courierPresence.goOnline();
        if (!res.ok) {
          const reason =
            res.reason === 'no_membership' ? t.online.noMembership : res.reason === 'membership_expired' ? t.online.expired : t.online.retry;
          Alert.alert(t.online.failTitle, reason, [
            { text: t.common.close, style: 'cancel' },
            { text: t.online.membership, onPress: () => router.push('/(tabs)/kurye-ol') },
          ]);
        }
      } else {
        await courierPresence.goOffline();
      }
    } catch (e: any) {
      Alert.alert(t.common.error, e?.message || t.online.changeFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.card, online ? styles.cardOnline : styles.cardOffline]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{online ? t.online.online : t.online.offline}</Text>
        <Text style={styles.subtitle}>
          {online ? t.online.onlineText : t.online.offlineText}
        </Text>
      </View>
      {busy ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <View style={{ direction: 'ltr' }}>
          <Switch
            value={online}
            onValueChange={toggle}
            trackColor={{ false: '#475569', true: colors.primary }}
            thumbColor="#ffffff"
            {...({ activeThumbColor: '#FFFFFF' } as any)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.xl,
  },
  cardOnline: { backgroundColor: colors.emeraldSurface },
  cardOffline: { backgroundColor: colors.navySurface },
  title: { color: '#ffffff', fontFamily: fonts.bold, fontSize: 16 },
  subtitle: { color: '#CBD5E1', fontFamily: fonts.regular, fontSize: 13, marginTop: 2 },
});
