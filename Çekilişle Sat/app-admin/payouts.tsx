import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { formatUsd } from '@/lib/fx';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Button, EmptyState, ScreenHeader, goBack } from '@/components/ui';

type Tab = 'payouts' | 'refunds';

interface Person {
  full_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
}
interface Payout {
  listing_id: string;
  gross_usd: number | string;
  commission_percent: number | string;
  commission_usd: number | string;
  net_usd: number | string;
  status: 'pending' | 'paid';
  created_at: string;
  paid_at: string | null;
  listings: { title: string } | null;
  seller: Person | null;
}
interface Refund {
  order_id: string;
  amount_usd: number | string;
  reason: string;
  status: 'open' | 'done';
  created_at: string;
  listings: { title: string } | null;
  buyer: Person | null;
}

// Çekiliş sonrası para işleri (otomatik oluşan listeler): satıcıya ödenecek net tutar ve süresi dolan ilanların alıcı iadeleri.
// Para transferini siz yaparsınız; burada yalnızca kim, ne kadar ve yapıldı mı takip edilir.
export default function PayoutsScreen() {
  const [tab, setTab] = useState<Tab>('payouts');
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([
        supabase
          .from('payouts')
          .select('listing_id, gross_usd, commission_percent, commission_usd, net_usd, status, created_at, paid_at, listings(title), seller:profiles!payouts_seller_id_fkey(full_name, email, phone, address)')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('refund_requests')
          .select('order_id, amount_usd, reason, status, created_at, listings(title), buyer:profiles!refund_requests_user_id_fkey(full_name, email, phone, address)')
          .order('created_at', { ascending: false })
          .limit(200),
      ]);
      if (p.error) throw p.error;
      if (r.error) throw r.error;
      setPayouts((p.data ?? []) as unknown as Payout[]);
      setRefunds((r.data ?? []) as unknown as Refund[]);
    } catch (e) {
      Alert.alert('Veriler yüklenemedi', `${describeError(e)}\n\nsupabase/migrations/011_automated_draws.sql çalıştırıldı mı?`);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const markPayout = (p: Payout) =>
    Alert.alert('Ödemeyi onayla', `${p.listings?.title ?? 'Çekiliş'}: satıcıya ${formatUsd(Number(p.net_usd))} ödediniz mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Ödendi',
        onPress: async () => {
          setBusy(p.listing_id);
          const { error } = await supabase.rpc('admin_mark_payout_paid', { p_listing_id: p.listing_id, p_note: null });
          setBusy(null);
          if (error) return Alert.alert('Hata', describeError(error));
          load();
        },
      },
    ]);

  const markRefund = (r: Refund) =>
    Alert.alert('İadeyi onayla', `${formatUsd(Number(r.amount_usd))} tutarını PayTR panelinden iade ettiniz mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'İade edildi',
        onPress: async () => {
          setBusy(r.order_id);
          const { error } = await supabase.rpc('admin_mark_refund_done', { p_order_id: r.order_id, p_note: null });
          setBusy(null);
          if (error) return Alert.alert('Hata', describeError(error));
          load();
        },
      },
    ]);

  const person = (x: Person | null) => (x ? [x.full_name, x.phone, x.email].filter(Boolean).join(' · ') || '—' : '—');
  const pendingPayouts = payouts.filter((p) => p.status === 'pending').length;
  const openRefunds = refunds.filter((r) => r.status === 'open').length;
  const list = tab === 'payouts' ? payouts : refunds;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Ödemeler ve İadeler" onBack={() => goBack('/dashboard')} />
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'payouts' && styles.tabOn]} onPress={() => setTab('payouts')}>
          <Text style={[styles.tabText, tab === 'payouts' && styles.tabTextOn]} numberOfLines={1}>Satıcı ödemeleri ({pendingPayouts})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'refunds' && styles.tabOn]} onPress={() => setTab('refunds')}>
          <Text style={[styles.tabText, tab === 'refunds' && styles.tabTextOn]} numberOfLines={1}>İadeler ({openRefunds})</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.muted}>
          {tab === 'payouts'
            ? 'Çekilişi yapılan her ilan için satıcıya ödenecek net tutar otomatik hesaplanır (satış toplamı − komisyon). Parayı gönderdikten sonra "Ödendi" olarak işaretleyin.'
            : 'Süresi dolup biletleri satılamayan ilanların alıcılarına iade gerekir. İadeyi PayTR panelinden yapın, sonra "İade edildi" olarak işaretleyin.'}
        </Text>
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && list.length === 0 && <EmptyState text={tab === 'payouts' ? 'Henüz ödeme kaydı yok' : 'İade gereken kayıt yok'} />}

        {tab === 'payouts' &&
          payouts.map((p) => (
            <View key={p.listing_id} style={styles.card}>
              <View style={styles.row}>
                <Badge label={p.status === 'pending' ? 'Ödeme bekliyor' : 'Ödendi'} tone={p.status === 'pending' ? 'orange' : 'success'} />
              </View>
              <Text style={styles.title}>{p.listings?.title ?? 'Çekiliş'}</Text>
              <Text style={styles.meta}>Satıcı: {person(p.seller)}</Text>
              {!!p.seller?.address && <Text style={styles.meta}>Adres: {p.seller.address}</Text>}
              <Text style={styles.meta}>Satış toplamı {formatUsd(Number(p.gross_usd))} · komisyon %{Number(p.commission_percent)} ({formatUsd(Number(p.commission_usd))})</Text>
              <Text style={styles.net}>Satıcıya ödenecek: {formatUsd(Number(p.net_usd))}</Text>
              {p.status === 'pending' && <Button title="Ödendi olarak işaretle" loading={busy === p.listing_id} onPress={() => markPayout(p)} />}
              {p.status === 'paid' && !!p.paid_at && <Text style={styles.meta}>Ödeme tarihi: {new Date(p.paid_at).toLocaleDateString('tr-TR')}</Text>}
            </View>
          ))}

        {tab === 'refunds' &&
          refunds.map((r) => (
            <View key={r.order_id} style={styles.card}>
              <View style={styles.row}>
                <Badge label={r.status === 'open' ? 'İade bekliyor' : 'İade edildi'} tone={r.status === 'open' ? 'orange' : 'success'} />
              </View>
              <Text style={styles.title}>{r.listings?.title ?? 'Çekiliş'}</Text>
              <Text style={styles.meta}>Alıcı: {person(r.buyer)}</Text>
              <Text style={styles.meta}>{r.reason}</Text>
              <Text style={styles.net}>İade tutarı: {formatUsd(Number(r.amount_usd))}</Text>
              {r.status === 'open' && <Button title="İade edildi olarak işaretle" loading={busy === r.order_id} onPress={() => markRefund(r)} />}
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  tabs: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center' },
  tabOn: { backgroundColor: colors.white, borderColor: colors.white },
  tabText: { color: colors.white, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  tabTextOn: { color: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  muted: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-Regular' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs, ...shadow },
  row: { flexDirection: 'row', gap: spacing.sm },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  meta: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-Regular' },
  net: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-Bold', marginVertical: spacing.xs },
});
