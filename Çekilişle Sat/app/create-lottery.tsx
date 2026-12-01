import { currentLocale } from '@/lib/i18n';
import React, { useEffect, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Switch, ViewStyle, Keyboard, Platform } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, X, Check, Truck, MapPin, Minus, Plus, CalendarClock } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSettings } from '@/contexts/SettingsContext';
import { createListing } from '@/lib/listings';
import { drawDayRange, drawHourLabel } from '@/lib/draw-schedule';
import { CATEGORIES, CategoryKey } from '@/lib/categories';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, Card, ScreenHeader, Chip, goBack } from '@/components/ui';

const STEPS = ['Ürün Bilgileri', 'Bilet Ayarları', 'Onay'];
const MAX_IMAGES = 5;

interface Form {
  category: CategoryKey | '';
  title: string;
  description: string;
  brand: string;
  model: string;
  year: string;
  color: string;
  size: string;
  km: string;
  warranty: boolean;
  targetAmount: string;
  ticketPrice: string;
  deliveryMethod: 'cargo' | 'pickup';
  deliveryAddress: string;
  /** Tüm biletler satıldıktan kaç gün sonra çekiliş otomatik yapılır */
  drawDays: number;
}

const EMPTY: Form = {
  category: '',
  title: '',
  description: '',
  brand: '',
  model: '',
  year: '',
  color: '',
  size: '',
  km: '',
  warranty: false,
  targetAmount: '',
  ticketPrice: '',
  deliveryMethod: 'cargo',
  deliveryAddress: '',
  drawDays: 7,
};

export default function CreateLotteryScreen() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const { settings } = useAppSettings();
  // Klavye açıkken alt çubuk gizlenir; aksi halde form alanına çok az yer kalır.
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const [form, setForm] = useState<Form>(EMPTY);
  const [images, setImages] = useState<string[]>([]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const autoDraw = settings.draw_auto !== '0';
  const range = drawDayRange(settings);
  const drawDays = Math.min(Math.max(form.drawDays, range.min), range.max);
  const changeDays = (delta: number) => {
    Keyboard.dismiss();
    set('drawDays')(Math.min(Math.max(drawDays + delta, range.min), range.max));
  };
  const quickDays = Array.from(new Set([range.min, 7, 10, 15, 20, 25, range.max])).filter((d) => d >= range.min && d <= range.max).sort((a, b) => a - b);

  const totalTickets = (() => {
    const target = parseFloat(form.targetAmount.replace(',', '.'));
    const price = parseFloat(form.ticketPrice.replace(',', '.'));
    return target > 0 && price > 0 ? Math.ceil(target / price) : 0;
  })();

  const addImage = async () => {
    if (images.length >= MAX_IMAGES) {
      Alert.alert('Uyarı', `En fazla ${MAX_IMAGES} fotoğraf ekleyebilirsiniz`);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_IMAGES - images.length,
      quality: 0.7,
    });
    if (result.canceled) return;
    setImages([...images, ...result.assets.map((a) => a.uri)].slice(0, MAX_IMAGES));
  };

  // Her adımda yalnızca o adımın zorunlu alanları kontrol edilir
  const nextStep = () => {
    if (step === 0) {
      if (!form.category) return Alert.alert('Eksik bilgi', 'Lütfen bir kategori seçin');
      if (images.length === 0) return Alert.alert('Eksik bilgi', 'En az 1 fotoğraf eklemelisiniz');
      if (!form.title.trim() || !form.description.trim()) return Alert.alert('Eksik bilgi', 'Başlık ve açıklama zorunludur');
    }
    if (step === 1) {
      const target = parseFloat(form.targetAmount.replace(',', '.'));
      const price = parseFloat(form.ticketPrice.replace(',', '.'));
      if (!(target > 0) || !(price > 0)) return Alert.alert('Hata', 'Tutar ve bilet fiyatı sıfırdan büyük olmalı');
      if (price > target) return Alert.alert('Hata', 'Bilet fiyatı hedef tutardan büyük olamaz');
      if (Math.ceil(target / price) > 10000000) return Alert.alert('Hata', 'Bilet sayısı çok fazla; bilet fiyatını artırın');
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const submit = async () => {
    if (!user) return Alert.alert('Hata', 'Oturum bulunamadı, lütfen tekrar giriş yapın');
    if (!acceptedTerms) return Alert.alert('Hata', 'Lütfen koşulları kabul edin');
    setSubmitting(true);
    try {
      await createListing(user.id, {
        category: form.category || 'diger',
        title: form.title,
        description: form.description,
        brand: form.brand,
        model: form.model,
        year: form.year,
        color: form.color,
        size: form.size,
        km: form.km,
        warranty: form.warranty,
        targetAmount: parseFloat(form.targetAmount.replace(',', '.')),
        ticketPrice: parseFloat(form.ticketPrice.replace(',', '.')),
        deliveryMethod: form.deliveryMethod,
        deliveryAddress: form.deliveryAddress,
        drawDate: new Date(Date.now() + Math.max(1, Number(settings.listing_expiry_days) || 90) * 24 * 60 * 60 * 1000).toISOString(),
        drawDelayDays: autoDraw ? drawDays : undefined,
        imageUris: images,
      });
      Alert.alert('İlan gönderildi', 'İlanınız admin onayına gönderildi. Onaylandıktan sonra yayına çıkacaktır.', [
        { text: 'Tamam', onPress: () => goBack() },
      ]);
    } catch (e) {
      Alert.alert('Hata', describeError(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Ürün Ekle" onBack={() => goBack()} />

      {/* Adım göstergesi */}
      <View style={styles.steps}>
        {STEPS.map((label, i) => {
          const done = i < step;
          const on = i === step;
          return (
            <View key={label} style={styles.stepItem}>
              <View style={[styles.stepDot, (done || on) && styles.stepDotOn]}>
                {done ? <Check size={14} color={colors.white} /> : <Text style={[styles.stepNum, on && styles.stepNumOn]}>{i + 1}</Text>}
              </View>
              <Text style={[styles.stepLabel, on && styles.stepLabelOn]}>{label}</Text>
            </View>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
        {step === 0 && (
          <>
            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Ürün fotoğrafları</Text>
              <Text style={styles.muted}>En fazla {MAX_IMAGES} fotoğraf · İlk fotoğraf kapak olur</Text>
              <View style={styles.imageGrid}>
                {images.map((uri, i) => (
                  <View key={uri + i} style={styles.imageBox}>
                    <Image source={{ uri }} style={styles.image} />
                    <TouchableOpacity style={styles.removeBtn} onPress={() => setImages(images.filter((_, idx) => idx !== i))}>
                      <X size={14} color={colors.white} />
                    </TouchableOpacity>
                  </View>
                ))}
                {images.length < MAX_IMAGES && (
                  <TouchableOpacity style={styles.addBox} onPress={addImage} activeOpacity={0.8}>
                    <Camera size={22} color={colors.navy} />
                    <Text style={styles.addText}>Ekle</Text>
                  </TouchableOpacity>
                )}
              </View>
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Kategori</Text>
              <View style={styles.chips}>
                {CATEGORIES.map(({ key, label }) => (
                  <Chip key={key} label={label} active={form.category === key} onPress={() => set('category')(key)} />
                ))}
              </View>
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Ürün bilgileri</Text>
              <Field label="Ürün başlığı *" value={form.title} onChangeText={set('title')} placeholder="Ürünün adı" />
              <Field label="Açıklama *" value={form.description} onChangeText={set('description')} placeholder="Ürünün durumu, özellikleri ve teslim koşulları" multiline />
              <View style={styles.row}>
                <Field style={styles.half} label="Marka" value={form.brand} onChangeText={set('brand')} placeholder="Marka" />
                <Field style={styles.half} label="Model" value={form.model} onChangeText={set('model')} placeholder="Model" />
              </View>
              <View style={styles.row}>
                <Field style={styles.half} label="Yıl" value={form.year} onChangeText={set('year')} placeholder="Model yılı" keyboardType="numeric" />
                <Field style={styles.half} label="Renk" value={form.color} onChangeText={set('color')} placeholder="Renk" />
              </View>
              <View style={styles.row}>
                <Field style={styles.half} label="Boyut (isteğe bağlı)" value={form.size} onChangeText={set('size')} placeholder="Boyut" />
                <Field style={styles.half} label="KM (isteğe bağlı)" value={form.km} onChangeText={set('km')} placeholder="Kilometre" keyboardType="numeric" />
              </View>
              <View style={styles.switchRow}>
                <Text style={styles.label}>Garanti var</Text>
                <Switch
                  value={form.warranty}
                  onValueChange={set('warranty')}
                  trackColor={{ false: colors.border, true: colors.orange }}
                  thumbColor={colors.white}
                />
              </View>
            </Card>
          </>
        )}

        {step === 1 && (
          <>
            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Bilet ayarları</Text>
              <Field label="Hedef tutar ($) *" value={form.targetAmount} onChangeText={set('targetAmount')} placeholder="Hedef tutar" keyboardType="numeric" hint="Tüm biletler satılınca çekiliş yapılır" />
              <Field label="Bilet fiyatı ($) *" value={form.ticketPrice} onChangeText={set('ticketPrice')} placeholder="Bilet fiyatı" keyboardType="numeric" />
              <View style={styles.summary}>
                <Text style={styles.label}>Toplam bilet</Text>
                <Text style={styles.summaryValue}>{totalTickets > 0 ? totalTickets.toLocaleString(currentLocale()) : '—'}</Text>
              </View>
            </Card>

            <Card style={{ gap: spacing.md }}>
              <View style={styles.drawHead}>
                <CalendarClock size={20} color={colors.orange} />
                <Text style={[styles.cardTitle, { flex: 1 }]}>Otomatik çekiliş günü</Text>
              </View>
              {autoDraw ? (
                <>
                  <Text style={styles.label}>Tüm biletler satıldıktan sonra kaçıncı gün çekilişin otomatik olarak yapılmasını istiyorsunuz?</Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity style={styles.stepBtn} onPress={() => changeDays(-1)} disabled={drawDays <= range.min} activeOpacity={0.8}>
                      <Minus size={20} color={drawDays <= range.min ? colors.textMuted : colors.navy} />
                    </TouchableOpacity>
                    <Text style={styles.stepValue}>{drawDays}. gün</Text>
                    <TouchableOpacity style={styles.stepBtn} onPress={() => changeDays(1)} disabled={drawDays >= range.max} activeOpacity={0.8}>
                      <Plus size={20} color={drawDays >= range.max ? colors.textMuted : colors.navy} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.chipRow}>
                    {quickDays.map((d) => (
                      <Chip key={d} label={`${d}. gün`} active={drawDays === d} onPress={() => { Keyboard.dismiss(); set('drawDays')(d); }} />
                    ))}
                  </View>
                  <Text style={styles.muted}>
                    {`${range.min} ile ${range.max} gün arasında seçebilirsiniz. Tüm biletler satıldığı an geri sayım başlar; seçtiğiniz gün saat ${drawHourLabel(settings)}'de çekiliş sistem tarafından canlı ve otomatik yapılır. Sonuç ana sayfada duyurulur ve kazanana bildirim gider.`}
                  </Text>
                </>
              ) : (
                <Text style={styles.muted}>Tüm biletler satıldığında çekilişin tarihi ve saati yönetim tarafından belirlenip duyurulur. Çekiliş, belirlenen saatte sistem tarafından canlı ve otomatik yapılır.</Text>
              )}
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Teslim yöntemi</Text>
              <View style={styles.row}>
                <DeliveryOption
                  label="Kargo"
                  icon={<Truck size={18} color={form.deliveryMethod === 'cargo' ? colors.orange : colors.navy} />}
                  active={form.deliveryMethod === 'cargo'}
                  onPress={() => { Keyboard.dismiss(); set('deliveryMethod')('cargo'); }}
                />
                <DeliveryOption
                  label="Elden"
                  icon={<MapPin size={18} color={form.deliveryMethod === 'pickup' ? colors.orange : colors.navy} />}
                  active={form.deliveryMethod === 'pickup'}
                  onPress={() => { Keyboard.dismiss(); set('deliveryMethod')('pickup'); }}
                />
              </View>
              <Field
                label={form.deliveryMethod === 'cargo' ? 'Kargo adresi' : 'Teslim adresi'}
                value={form.deliveryAddress}
                onChangeText={set('deliveryAddress')}
                placeholder="Adres bilgisi"
                multiline
              />
            </Card>
          </>
        )}

        {step === 2 && (
          <>
            <Card style={{ gap: spacing.md }}>
              <Text style={styles.cardTitle}>Özet</Text>
              <SummaryRow label="Ürün" value={form.title} />
              <SummaryRow label="Fotoğraf" value={`${images.length} adet`} />
              <SummaryRow label="Hedef tutar" value={`$${form.targetAmount}`} />
              <SummaryRow label="Bilet fiyatı" value={`$${form.ticketPrice}`} />
              <SummaryRow label="Toplam bilet" value={totalTickets.toLocaleString(currentLocale())} />
              {autoDraw && <SummaryRow label="Otomatik çekiliş" value={`Biletler bitince ${drawDays}. gün, ${drawHourLabel(settings)}`} />}
            </Card>

            <Card style={{ gap: spacing.md }}>
              <Text style={styles.warnTitle}>{settings.listing_terms_title}</Text>
              {!!settings.listing_terms_1.trim() && <Text style={styles.warnText}>{settings.listing_terms_1}</Text>}
              {!!settings.listing_terms_2.trim() && <Text style={styles.warnText}>{settings.listing_terms_2}</Text>}
              <TouchableOpacity style={styles.termsRow} onPress={() => setAcceptedTerms((v) => !v)} activeOpacity={0.8}>
                <View style={[styles.checkbox, acceptedTerms && styles.checkboxOn]}>
                  {acceptedTerms && <Check size={14} color={colors.white} />}
                </View>
                <Text style={styles.termsText}>{settings.listing_terms_accept}</Text>
              </TouchableOpacity>
            </Card>
          </>
        )}
      </ScrollView>

      {/* Alt çubuk */}
      {/* Klavye açıkken: klavyeyi kapatma çubuğu (alt çubuk klavye kapanınca geri gelir) */}
      {keyboardOpen && (
        <TouchableOpacity style={styles.kbBar} onPress={() => Keyboard.dismiss()} activeOpacity={0.8}>
          <Text style={styles.kbBarText}>Klavyeyi kapat</Text>
        </TouchableOpacity>
      )}
      {!keyboardOpen && <View style={styles.footer}>
        {step > 0 && (
          <Button title="Geri" variant="secondary" style={{ flex: 1 }} onPress={() => setStep((s) => s - 1)} />
        )}
        {step < STEPS.length - 1 ? (
          <Button title="Devam Et" style={{ flex: 1 }} onPress={nextStep} />
        ) : (
          <Button title="Onaya Gönder" loading={submitting} disabled={!acceptedTerms} style={{ flex: 1 }} onPress={submit} />
        )}
      </View>}
    </SafeAreaView>
  );
}

function Field({
  label,
  hint,
  multiline,
  style,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string; hint?: string; style?: ViewStyle }) {
  return (
    <View style={[{ gap: 4 }, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        returnKeyType={multiline ? 'default' : 'done'}
        onSubmitEditing={multiline ? undefined : () => Keyboard.dismiss()}
        {...props}
      />
      {hint && <Text style={styles.muted}>{hint}</Text>}
    </View>
  );
}

function DeliveryOption({ label, icon, active, onPress }: { label: string; icon: React.ReactNode; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.delivery, active && styles.deliveryOn]} onPress={onPress} activeOpacity={0.8}>
      {icon}
      <Text style={[styles.deliveryText, active && { color: colors.orange }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.summaryValue} numberOfLines={1}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  steps: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    marginTop: spacing.xs,
  },
  stepItem: { alignItems: 'center', gap: 6 },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  stepNum: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Bold' },
  stepNumOn: { color: colors.white },
  stepLabel: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  stepLabelOn: { color: colors.blue },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xl },
  cardTitle: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  muted: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular' },
  label: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
  textArea: { height: 96, paddingTop: spacing.md, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  imageBox: { position: 'relative' },
  image: { width: 84, height: 84, borderRadius: radius.md },
  removeBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBox: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.surface,
  },
  addText: { color: colors.navy, fontSize: 12, fontFamily: 'Inter-SemiBold' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  summaryValue: { flexShrink: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Bold' },
  delivery: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  deliveryOn: { borderColor: colors.orange, backgroundColor: '#FFF4EA' },
  deliveryText: { color: colors.navy, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  warnTitle: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  warnText: { color: colors.text, fontSize: 13, lineHeight: 19, fontFamily: 'Inter-Regular' },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  termsText: { flex: 1, color: colors.text, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  drawHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  stepBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  stepValue: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold', minWidth: 90, textAlign: 'center' },
  kbBar: { alignItems: 'flex-end', paddingHorizontal: spacing.lg, paddingVertical: 10, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  kbBarText: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
