import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RefreshCw } from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { fetchUsdRate, formatTry, formatUsd } from '@/lib/fx';
import { formatMoney } from '@/lib/currency';
import { fetchSettings } from '@/lib/settings';
import { timeAgo } from '@/lib/notifications';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Badge, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

// Kullanıcılara ekranda gösterilen örnek para birimleri
const SHOWN_CURRENCIES = ['EUR', 'GBP', 'NGN', 'KES', 'GHS', 'ZAR', 'XOF', 'EGP', 'MAD'];
const SAMPLES = [1, 10, 50, 100];

interface OrderRow {
  id: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  amount: number | string;
  quantity: number;
  provider_reference: string | null;
  created_at: string;
  listings: { title: string } | null;
}

interface AlertRow {
  id: number;
  action: string;
  entity_id: string | null;
  created_at: string;
}

const ACTION_LABELS: Record<string, string> = {
  paytr_refund_needed: 'İADE GEREKİYOR: ödeme alındı, bilet kalmadı',
  paytr_amount_mismatch: 'Tutar uyuşmazlığı: bilet verilmedi',
  paytr_test_payment_ignored: 'Test ödemesi yok sayıldı',
  paytr_order_not_found: 'Siparişi olmayan bildirim',
};

const STATUS: Record<OrderRow['status'], { label: string; tone: 'orange' | 'navy' | 'success' | 'muted' }> = {
  pending: { label: 'Beklemede', tone: 'muted' },
  paid: { label: 'Ödendi', tone: 'success' },
  failed: { label: 'Başarısız', tone: 'orange' },
  refunded: { label: 'İade edildi', tone: 'navy' },
};

// Ödeme anında PayTR'ye gönderilen TL tutarı (kuruş), işlem numarasının sonunda taşınır: <sipariş>K<kuruş>
const chargedTry = (ref: string | null) => {
  const m = ref ? /K(\d+)$/.exec(ref) : null;
  return m ? Number(m[1]) / 100 : null;
};

// Kur ve ödemeler: canlı kur, kullanıcıya gösterilen kurlar, siparişler ve dikkat gerektiren ödeme olayları.
export default function RatesScreen() {
  const [tryRate, setTryRate] = useState<{ rate: number; date: string } | null>(null);
  const [margin, setMargin] = useState(0);
  const [others, setOthers] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [rate, settings, others_, ordersRes, alertsRes] = await Promise.all([
        fetchUsdRate('TRY'),
        fetchSettings().catch(() => null),
        Promise.all(SHOWN_CURRENCIES.map((c) => fetchUsdRate(c).then((r) => [c, r.rate] as const).catch(() => [c, 0] as const))),
        supabase
          .from('orders')
          .select('id, status, amount, quantity, provider_reference, created_at, listings(title)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('audit_log')
          .select('id, action, entity_id, created_at')
          .in('action', Object.keys(ACTION_LABELS))
          .order('created_at', { ascending: false })
          .limit(20),
      ]);
      setTryRate(rate);
      setMargin(Number(settings?.fx_margin_percent ?? 0) || 0);
      setOthers(Object.fromEntries(others_));
      if (ordersRes.error) throw ordersRes.error;
      if (alertsRes.error) throw alertsRes.error;
      setOrders((ordersRes.data ?? []) as unknown as OrderRow[]);
      setAlerts((alertsRes.data ?? []) as AlertRow[]);
    } catch (e) {
      Alert.alert('Veriler yüklenemedi', describeError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const applied = tryRate ? tryRate.rate * (1 + margin / 100) : null;

  const totals = useMemo(() => {
    const paid = orders.filter((o) => o.status === 'paid');
    return {
      count: paid.length,
      usd: paid.reduce((s, o) => s + Number(o.amount), 0),
      tryTotal: paid.reduce((s, o) => s + (chargedTry(o.provider_reference) ?? 0), 0),
    };
  }, [orders]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Kur ve Ödemeler"
        onBack={() => goBack('/dashboard')}
        right={
          <TouchableOpacity onPress={load} hitSlop={10} accessibilityLabel="Yenile">
            <RefreshCw size={20} color={colors.white} />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading && <Text style={styles.muted}>Yükleniyor...</Text>}

        <Card style={{ gap: spacing.sm }}>
          <Text style={styles.title}>Canlı dolar/TL kuru</Text>
          {tryRate ? (
            <>
              <Text style={styles.big}>1 $ = {formatTry(tryRate.rate)}</Text>
              <Text style={styles.muted}>
                Kaynak: Frankfurter · kur tarihi {tryRate.date || '-'} · güvenlik payı %{margin} → ödemede uygulanan kur {formatTry(applied ?? 0)}
              </Text>
              <View style={styles.table}>
                {SAMPLES.map((usd) => (
                  <View key={usd} style={styles.tableRow}>
                    <Text style={styles.cellLabel}>{formatUsd(usd)} paket</Text>
                    <Text style={styles.cellValue}>{formatTry((applied ?? 0) * usd)} çekilir</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity onPress={() => router.push('/app-settings' as never)}>
                <Text style={styles.link}>Güvenlik payını Uygulama Ayarları'ndan değiştir →</Text>
              </TouchableOpacity>
            </>
          ) : (
            !loading && <Text style={styles.muted}>Kur alınamadı. Kur alınamazsa kullanıcılar ödeme başlatamaz.</Text>
          )}
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <Text style={styles.title}>Kullanıcılara gösterilen kurlar</Text>
          <Text style={styles.muted}>Her kullanıcı ülkesine göre bu birimlerden birini görür (1 $ karşılığı).</Text>
          <View style={styles.table}>
            {SHOWN_CURRENCIES.map((c) => (
              <View key={c} style={styles.tableRow}>
                <Text style={styles.cellLabel}>{c}</Text>
                <Text style={styles.cellValue}>{others[c] ? formatMoney(others[c], c) : '—'}</Text>
              </View>
            ))}
          </View>
        </Card>

        {alerts.length > 0 && (
          <Card style={{ gap: spacing.sm }}>
            <Text style={[styles.title, { color: colors.danger }]}>Dikkat gerektirenler</Text>
            {alerts.map((a) => (
              <View key={a.id} style={styles.alertRow}>
                <Text style={styles.cellLabel}>{ACTION_LABELS[a.action] ?? a.action}</Text>
                <Text style={styles.muted}>
                  Sipariş: {a.entity_id ?? '-'} · {timeAgo(a.created_at)}
                </Text>
              </View>
            ))}
          </Card>
        )}

        <Card style={{ gap: spacing.sm }}>
          <Text style={styles.title}>Siparişler (son 50)</Text>
          <Text style={styles.muted}>
            Ödenen: {totals.count} sipariş · {formatUsd(totals.usd)} değerinde · tahsil edilen {formatTry(totals.tryTotal)}
          </Text>
        </Card>

        {orders.length === 0 && !loading && <EmptyState text="Henüz sipariş yok" />}
        {orders.map((o) => {
          const tl = chargedTry(o.provider_reference);
          const s = STATUS[o.status];
          return (
            <View key={o.id} style={styles.order}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.cellLabel} numberOfLines={1}>{o.listings?.title ?? 'Çekiliş'}</Text>
                <Text style={styles.muted}>
                  {o.quantity} bilet · {formatUsd(Number(o.amount))}
                  {tl !== null ? ` · çekilen ${formatTry(tl)}` : ''} · {timeAgo(o.created_at)}
                </Text>
              </View>
              <Badge label={s.label} tone={s.tone} />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  big: { color: colors.orange, fontSize: 26, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular' },
  link: { color: colors.blue, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  table: { gap: 2, marginTop: spacing.xs },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  cellLabel: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  cellValue: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-Regular' },
  alertRow: { gap: 2, paddingVertical: 4 },
  order: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, ...shadow },
});
