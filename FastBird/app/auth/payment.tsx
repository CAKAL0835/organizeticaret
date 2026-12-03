import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ShieldCheck, Check } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import { dispatchService } from '../../services/dispatch';
import { paymentsEnabled, payWithPayTR } from '../../services/payments';
import { useI18n, fmt } from '../../i18n';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';

/**
 * Kurye üyelik ödemesi.
 * - Online ödeme KAPALIYSA (PayTR anahtarları girilmemiş): ücretsiz deneme olarak başlatılır.
 * - AÇIKSA: PayTR güvenli ödeme sayfası açılır; üyelik ödeme onayıyla sunucuda aktifleşir.
 * Kart bilgileri bu uygulamada toplanmaz.
 */
export default function Payment() {
  const { t } = useI18n();
  const p = t.payment;
  const params = useLocalSearchParams();
  const amount = params.amount ? parseFloat(params.amount as string) : 0;
  let vehicles: string[] = [];
  try { vehicles = JSON.parse((params.userTypes as string) || '[]'); } catch { /* boş */ }

  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    paymentsEnabled().then(setEnabled).catch(() => setEnabled(false));
    return () => { cancelled.current = true; };
  }, []);

  const done = (msg: string) =>
    Alert.alert(p.successTitle, msg, [{ text: t.common.ok, onPress: () => router.replace('/(tabs)') }]);

  const start = async () => {
    if (!vehicles.length) {
      Alert.alert(t.common.error, p.courierSaveFailed);
      return;
    }
    if (!accepted) {
      Alert.alert(t.common.warning, p.acceptTerms);
      return;
    }
    setBusy(true);
    try {
      if (!enabled) {
        await dispatchService.registerVehicles(vehicles);
        done(p.successCourier);
        return;
      }
      setWaiting(true);
      const { result } = await payWithPayTR('courier_membership', { vehicles }, { isCancelled: () => cancelled.current });
      if (result === 'paid') done(p.successCourier);
      else if (result === 'not_configured') Alert.alert(t.common.error, p.unavailable);
      else if (result === 'timeout') Alert.alert(t.common.warning, p.timeout);
      else if (result === 'failed') Alert.alert(t.common.error, p.failed);
    } catch (e: any) {
      Alert.alert(t.common.error, e?.message === 'not_a_courier' ? p.courierSaveFailed : e?.message || p.courierSaveFailed);
    } finally {
      setBusy(false);
      setWaiting(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title={p.secureTitle} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[card, styles.box]}>
          <Text style={type.h2}>{fmt(p.payButton, { amount })}</Text>
          <Text style={styles.muted}>{vehicles.join(' · ')}</Text>
        </View>

        <View style={[card, styles.box, { flexDirection: 'row', gap: 10, alignItems: 'flex-start' }]}>
          <ShieldCheck size={22} color={colors.emeraldMid} />
          <Text style={[styles.muted, { flex: 1 }]}>{enabled === false ? p.trialNote : p.secureInfo}</Text>
        </View>

        <Pressable style={styles.terms} onPress={() => setAccepted(!accepted)}>
          <View style={[styles.check, accepted && styles.checkOn]}>{accepted && <Check size={14} color="#FFFFFF" />}</View>
          <Text style={[styles.muted, { flex: 1 }]}>{fmt(p.terms, { amount })}</Text>
        </Pressable>

        {waiting && (
          <View style={styles.waiting}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.muted}>{p.waiting}</Text>
          </View>
        )}

        <Pressable style={[styles.btn, (busy || enabled === null) && { opacity: 0.6 }]} disabled={busy || enabled === null} onPress={start}>
          {busy && !waiting ? <ActivityIndicator color="#FFFFFF" /> : (
            <Text style={styles.btnText}>{enabled === false ? p.trialButton : fmt(p.payButton, { amount })}</Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 14 },
  box: { padding: 16, gap: 6 },
  muted: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  terms: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  waiting: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  btn: { height: 54, borderRadius: radius.xl, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.glow },
  btnText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
});
