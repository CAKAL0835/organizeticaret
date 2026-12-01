import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { describeError } from '@/lib/errors';
import { fetchGroup, fetchGroupStatus, fetchOrder, fetchOrderStatus, latestPaymentFailure, OrderSummary, PaymentForm, startPayment } from '@/lib/payments';
import { cartActions } from '@/lib/cart';
import { formatTry, useUsdTry, usdToTry } from '@/lib/fx';
import { useCurrency } from '@/contexts/CurrencyContext';
import { colors, radius, spacing } from '@/constants/theme';
import { Button, Card, ScreenHeader, goBack } from '@/components/ui';
import { FrameResult, PaymentFrame } from '@/components/payment-frame';

const POLL_MS = 2500;
const POLL_MAX_MS = 10 * 60 * 1000;

// Luhn: yanlış yazılmış kart numarasını PayTR'ye göndermeden yakalar.
function luhnOk(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

// Ödeme ekranı (referans 13). Kart bilgisi yalnızca bu cihazdan doğrudan PayTR'ye gönderilir (3D Secure ile);
// sunucumuza ya da veritabanımıza gitmez, saklanmaz. Biletler yalnızca PayTR'nin sunucuya gönderdiği onaydan sonra verilir.
export default function PaymentScreen() {
  // Tek sipariş (orderId) ya da sepet (groupId: birden çok siparişin tek ödemesi)
  const { orderId: orderParam, groupId } = useLocalSearchParams<{ orderId?: string; groupId?: string }>();
  const isGroup = !!groupId;
  const orderId = isGroup ? groupId : orderParam;
  const { profile, user, refreshProfile } = useAuth();
  const fx = useUsdTry();
  const { fmt } = useCurrency();
  const attemptStartRef = useRef(0);
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [card, setCard] = useState({ owner: '', number: '', month: '', year: '', cvv: '' });
  const [busy, setBusy] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentForm | null>(null);
  const [verifying, setVerifying] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!orderId) return;
    (isGroup ? fetchGroup(String(orderId)) : fetchOrder(String(orderId)))
      .then(setOrder)
      .catch((e) => setLoadError(describeError(e)));
  }, [orderId, isGroup]);

  useEffect(() => {
    if (profile) setForm({ name: profile.full_name ?? '', phone: profile.phone ?? '', address: profile.address ?? '' });
  }, [profile]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
  }, []);
  useEffect(() => stopPolling, [stopPolling]);

  const closeFrame = useCallback(() => {
    setPaymentForm(null); // kart bilgisini içeren form bellekten atılır
    setCard({ owner: '', number: '', month: '', year: '', cvv: '' });
  }, []);

  const finish = useCallback(
    async (status: OrderSummary['status']) => {
      if (doneRef.current) return;
      if (status === 'paid') {
        doneRef.current = true;
        stopPolling();
        if (isGroup) cartActions.clear(); // ödenen sepet boşaltılır
        router.replace({ pathname: '/purchase-success', params: { title: order?.title ?? 'Çekiliş', multi: isGroup ? '1' : '' } });
      } else if (status === 'failed') {
        doneRef.current = true;
        stopPolling();
        closeFrame();
        setVerifying(false);
        const reason = user ? await latestPaymentFailure(user.id) : null;
        Alert.alert('Ödeme tamamlanamadı', reason ?? 'Ödeme onaylanmadı, kartınızdan çekim yapılmadı. Tekrar deneyebilirsiniz.');
        // Başarısız sipariş yeniden ödenemez; yeni sipariş için bilet seçimine dönülür
        goBack();
      }
    },
    [closeFrame, isGroup, order?.title, stopPolling, user]
  );

  // Ödeme sürerken siparişin durumunu izler (PayTR onayı sunucuya geldiğinde 'paid' olur)
  const startPolling = useCallback(() => {
    stopPolling();
    const startedAt = Date.now();
    pollRef.current = setInterval(async () => {
      try {
        const status = isGroup ? await fetchGroupStatus(String(orderId)) : await fetchOrderStatus(String(orderId));
        await finish(status);
        // Başarısız ödeme siparişi kapatmaz (başka kartla yeniden denenebilir); neden sunucudan bildirim olarak gelir.
        if (!doneRef.current && status === 'pending' && user) {
          const reason = await latestPaymentFailure(user.id, attemptStartRef.current);
          if (reason) {
            stopPolling();
            closeFrame();
            setVerifying(false);
            Alert.alert('Ödeme tamamlanamadı', reason);
          }
        }
      } catch (e) {
        stopPolling();
        Alert.alert('Sipariş durumu okunamadı', describeError(e));
      }
      if (Date.now() - startedAt > POLL_MAX_MS) {
        stopPolling();
        setVerifying(false);
        Alert.alert('Sonuç bekleniyor', 'Ödemeniz tamamlandıysa biletleriniz kısa süre içinde "Biletlerim" bölümünde görünür.');
      }
    }, POLL_MS);
  }, [finish, orderId, stopPolling]);

  // PayTR müşteriyi başarı ya da hata adresine yönlendirince pencere kapanır. Kesin sonuç (ve hata nedeni) yine
  // sunucuya gelen imzalı bildirimle belirlenir; bildirim birkaç saniye gecikebileceğinden izleme sürer.
  const onFrameResult = (_result: FrameResult) => {
    closeFrame();
    setVerifying(true);
  };

  const validate = (): string | null => {
    const name = form.name.trim();
    const phone = form.phone.replace(/\D/g, '');
    if (name.length < 3 || phone.length < 10 || form.address.trim().length < 10) {
      return 'Ad soyad, telefon (en az 10 hane) ve adres (en az 10 karakter) gerekli. Ödeme sağlayıcısı bu bilgileri zorunlu tutar.';
    }
    const digits = card.number.replace(/\D/g, '');
    if (card.owner.trim().length < 3) return 'Kart üzerindeki ismi girin';
    if (digits.length !== 16 || !luhnOk(digits)) return 'Kart numarası geçersiz görünüyor, lütfen kontrol edin';
    const month = Number(card.month);
    const year = Number(card.year);
    if (!(month >= 1 && month <= 12)) return 'Son kullanma ayı 01-12 arasında olmalı';
    const now = new Date();
    const yy = now.getFullYear() % 100;
    if (!(card.year.length === 2 && year >= yy && year <= yy + 20)) return 'Son kullanma yılı geçersiz (iki hane, örn. 29)';
    if (year === yy && month < now.getMonth() + 1) return 'Kartın son kullanma tarihi geçmiş';
    if (!/^\d{3}$/.test(card.cvv)) return 'CVV 3 haneli olmalı';
    return null;
  };

  const pay = async () => {
    const problem = validate();
    if (problem) {
      Alert.alert('Eksik veya hatalı bilgi', problem);
      return;
    }
    if (!user) return;
    setBusy(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: form.name.trim(), phone: form.phone.replace(/\D/g, ''), address: form.address.trim() })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();

      // Sunucu yalnızca imzalı alanları verir; kart bilgisi burada, cihazda eklenir ve doğrudan PayTR'ye gider.
      const signed = await startPayment(isGroup ? { groupId: String(orderId) } : String(orderId));
      const fields: Record<string, string> = {
        ...signed.fields,
        cc_owner: card.owner.trim().slice(0, 50),
        card_number: card.number.replace(/\D/g, ''),
        expiry_month: String(Number(card.month)),
        expiry_year: card.year,
        cvv: card.cvv,
      };
      doneRef.current = false;
      attemptStartRef.current = Date.now();
      setPaymentForm({ action: signed.action, fields });
      startPolling();
    } catch (e) {
      Alert.alert('Ödeme başlatılamadı', describeError(e));
    } finally {
      setBusy(false);
    }
  };

  const cancelFrame = () => {
    stopPolling();
    closeFrame();
    setVerifying(false);
  };

  const showForm = order?.status === 'pending' && !paymentForm && !verifying;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Ödeme Ekranı" onBack={() => goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {loadError && <Text style={styles.error}>{loadError}</Text>}
        {!order && !loadError && <ActivityIndicator color={colors.navy} />}

        {order && (
          <Card style={{ gap: spacing.xs }}>
            <Text style={styles.muted}>{order.quantity} bilet</Text>
            <Text style={styles.orderTitle} numberOfLines={2}>{order.title}</Text>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Ödenecek Tutar</Text>
              <Text style={styles.total}>{fmt(order.totalUSD)}</Text>
            </View>
            <Text style={styles.muted}>
              {fx.rate !== null
                ? `≈ ${formatTry(usdToTry(order.totalUSD, fx.rate))} · 1 $ = ${formatTry(fx.rate)} (${fx.date ?? 'güncel'} kuru)`
                : fx.error ?? 'TL karşılığı hesaplanıyor...'}
            </Text>
            <Text style={styles.muted}>Ödeme sağlayıcısı TL tahsil eder: kartınızdan, ödeme anındaki güncel kurla hesaplanan TL tutarı çekilir; bankanız kendi para biriminize çevirir.</Text>
          </Card>
        )}

        {order && order.status !== 'pending' && !verifying && (
          <Text style={styles.error}>Bu sipariş ödemeye uygun değil (durum: {order.status}).</Text>
        )}

        {showForm && (
          <>
            <Text style={styles.heading}>Kart Bilgileri</Text>
            <Labeled label="Kart Üzerindeki İsim" value={card.owner} autoCapitalize="characters" onChangeText={(v) => setCard({ ...card, owner: v })} />
            <Labeled
              label="Kart Numarası"
              value={card.number}
              keyboardType="number-pad"
              placeholder="1234 5678 9012 3456"
              onChangeText={(v) => setCard({ ...card, number: formatCard(v) })}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Labeled label="Ay" value={card.month} keyboardType="number-pad" maxLength={2} placeholder="12" onChangeText={(v) => setCard({ ...card, month: v.replace(/\D/g, '') })} />
              </View>
              <View style={{ flex: 1 }}>
                <Labeled label="Yıl" value={card.year} keyboardType="number-pad" maxLength={2} placeholder="29" onChangeText={(v) => setCard({ ...card, year: v.replace(/\D/g, '') })} />
              </View>
              <View style={{ flex: 1 }}>
                <Labeled label="CVV" value={card.cvv} keyboardType="number-pad" maxLength={3} secureTextEntry placeholder="123" onChangeText={(v) => setCard({ ...card, cvv: v.replace(/\D/g, '') })} />
              </View>
            </View>

            <Text style={styles.heading}>Fatura / İletişim Bilgileri</Text>
            <Labeled label="Ad Soyad" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
            <Labeled label="Telefon" value={form.phone} keyboardType="phone-pad" placeholder="05xx xxx xx xx" onChangeText={(v) => setForm({ ...form, phone: v })} />
            <Labeled label="Adres" value={form.address} multiline onChangeText={(v) => setForm({ ...form, address: v })} />

            <View style={styles.secure}>
              <Lock size={16} color={colors.blue} />
              <Text style={styles.secureText}>
                Kart bilgileriniz doğrudan PayTR'ye gönderilir ve 3D Secure ile doğrulanır. Uygulama sunucusuna gönderilmez, saklanmaz.
              </Text>
            </View>

            <Button title="Ödemeyi Tamamla" loading={busy} onPress={pay} />
          </>
        )}

        {paymentForm && (
          <>
            <PaymentFrame action={paymentForm.action} fields={paymentForm.fields} onResult={onFrameResult} />
            <Button title="Vazgeç" variant="secondary" onPress={cancelFrame} />
          </>
        )}

        {verifying && (
          <View style={styles.verifying}>
            <ActivityIndicator color={colors.navy} />
            <Text style={styles.muted}>Ödemeniz doğrulanıyor, lütfen bekleyin...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Labeled({ label, multiline, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { height: 80, textAlignVertical: 'top', paddingTop: spacing.md }]}
        multiline={multiline}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  heading: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold', marginTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
  muted: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-Regular' },
  orderTitle: { color: colors.navy, fontSize: 17, fontFamily: 'Inter-Bold' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  totalLabel: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  total: { color: colors.orange, fontSize: 28, fontFamily: 'Inter-Bold' },
  label: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
  secure: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secureText: { flex: 1, color: colors.textMuted, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-Regular' },
  verifying: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
});
