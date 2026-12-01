import { currentLocale } from '@/lib/i18n';
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import {
  User,
  Lock,
  Store,
  LogOut,
  Heart,
  Coins,
  Globe,
  Check,
  HelpCircle,
  Shield,
  FileText,
  Info,
  ChevronRight,
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/lib/favorites';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { LANGUAGES } from '@/lib/i18n';
import { LanguageModal } from '@/components/language-picker';
import { SELECTABLE_CURRENCIES } from '@/lib/currency';
import { PREF_ANNOUNCEMENTS, PREF_WARNING_DISMISSED, useBooleanPref } from '@/lib/preferences';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { ScreenHeader, goBack } from '@/components/ui';

type Route = '/account' | '/security' | '/seller' | '/help' | '/info/privacy' | '/info/terms' | '/about';

// Ayarlar: hesap, tercihler, cihaz verileri ve yasal bağlantılar. Her satır gerçek bir işlev görür.
export default function SettingsScreen() {
  const { profile, signOut } = useAuth();
  const { ids: favorites, clear: clearFavorites } = useFavorites();
  const announcements = useBooleanPref(PREF_ANNOUNCEMENTS, true);
  const warningDismissed = useBooleanPref(PREF_WARNING_DISMISSED, false);
  const version = Constants.expoConfig?.version ?? '-';
  const money = useCurrency();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { currentLanguage } = useLanguage();
  const currencyHint =
    (money.preference === 'auto' ? `Otomatik: ${money.currency}${money.country ? ` (${money.country})` : ''}` : money.currency) +
    (money.currency !== 'USD' && money.rate ? ` · 1 $ = ${money.rate.toLocaleString(currentLocale(), { maximumFractionDigits: 4 })} ${money.currency}` : '');

  const confirmClearFavorites = () => {
    if (favorites.length === 0) {
      Alert.alert('Favoriler', 'Favori listeniz zaten boş.');
      return;
    }
    Alert.alert('Favorileri temizle', `${favorites.length} favori çekiliş listeden kaldırılacak.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Temizle', style: 'destructive', onPress: clearFavorites },
    ]);
  };

  const resetPreferences = () => {
    Alert.alert('Tercihleri sıfırla', 'Bildirim ve açılış uyarısı tercihleri varsayılana döner. Favorileriniz silinmez.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sıfırla',
        onPress: () => {
          announcements.set(true);
          warningDismissed.set(false);
        },
      },
    ]);
  };

  const logout = () => {
    Alert.alert('Çıkış yap', 'Hesabınızdan çıkmak istiyor musunuz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth');
        },
      },
    ]);
  };

  const go = (path: Route) => () => router.push(path);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Ayarlar" onBack={() => goBack('/(tabs)/profile')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>Hesap</Text>
        <View style={styles.card}>
          <Row icon={<User size={20} color={colors.navy} />} label="Hesap Bilgileri" hint={profile?.email ?? undefined} onPress={go('/account')} />
          <Row icon={<Lock size={20} color={colors.navy} />} label="Güvenlik (şifre değiştir)" onPress={go('/security')} />
          <Row icon={<Store size={20} color={colors.navy} />} label="Satıcı Paneli" onPress={go('/seller')} />
          <Row icon={<LogOut size={20} color={colors.danger} />} label="Çıkış Yap" danger onPress={logout} last />
        </View>

        <Text style={styles.section}>Bildirimler</Text>
        <View style={styles.card}>
          <SwitchRow
            label="Genel duyuruları göster"
            hint="Kapalıyken Bildirimler ekranında yalnızca size özel bildirimler görünür."
            value={announcements.value}
            onChange={announcements.set}
            last
          />
        </View>

        <Text style={styles.section}>Uygulama</Text>
        <View style={styles.card}>
          <Row icon={<Globe size={20} color={colors.navy} />} label="Dil" hint={LANGUAGES.find((l) => l.code === currentLanguage)?.name} onPress={() => setLangOpen(true)} />
          <Row
            icon={<Coins size={20} color={colors.navy} />}
            label="Para birimi"
            hint={currencyHint}
            onPress={() => setPickerOpen(true)}
          />
          <SwitchRow
            label="Açılışta bilgilendirme uyarısını göster"
            hint="Bir sonraki uygulama açılışında geçerli olur."
            value={!warningDismissed.value}
            onChange={(on) => warningDismissed.set(!on)}
          />
          <Row
            icon={<Heart size={20} color={colors.navy} />}
            label="Favorileri temizle"
            hint={`${favorites.length} favori çekiliş`}
            onPress={confirmClearFavorites}
          />
          <Row label="Tercihleri sıfırla" hint="Bildirim ve uyarı tercihleri varsayılana döner" onPress={resetPreferences} last />
        </View>

        <Text style={styles.section}>Yardım ve Yasal</Text>
        <View style={styles.card}>
          <Row icon={<HelpCircle size={20} color={colors.navy} />} label="Yardım & Destek" onPress={go('/help')} />
          <Row icon={<Shield size={20} color={colors.navy} />} label="Gizlilik Politikası" onPress={go('/info/privacy')} />
          <Row icon={<FileText size={20} color={colors.navy} />} label="Kullanım Koşulları" onPress={go('/info/terms')} />
          <Row icon={<Info size={20} color={colors.navy} />} label="Hakkımızda" onPress={go('/about')} last />
        </View>

        <Text style={styles.note}>Fiyatlar ülkenize göre otomatik para biriminde gösterilir. Ödeme TL olarak çekilir; bankanız kendi para biriminize çevirir.</Text>

        <Text style={styles.version}>Çekilişle Sat · Sürüm {version}</Text>
      </ScrollView>

      <LanguageModal visible={langOpen} onClose={() => setLangOpen(false)} />
      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Para birimi</Text>
            <ScrollView>
              {['auto', ...SELECTABLE_CURRENCIES].map((code) => {
                const on = money.preference === code;
                return (
                  <TouchableOpacity
                    key={code}
                    style={styles.option}
                    onPress={() => {
                      money.setPreference(code);
                      setPickerOpen(false);
                    }}>
                    <Text style={styles.optionText}>{code === 'auto' ? 'Otomatik (ülkeme göre)' : code}</Text>
                    {on && <Check size={18} color={colors.orange} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={styles.close} onPress={() => setPickerOpen(false)}>
              <Text style={styles.closeText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Row({
  icon,
  label,
  hint,
  onPress,
  danger,
  last,
}: {
  icon?: React.ReactNode;
  label: string;
  hint?: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <TouchableOpacity style={[styles.row, !last && styles.divider]} onPress={onPress} activeOpacity={0.7}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, danger && { color: colors.danger }]}>{label}</Text>
        {!!hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

function SwitchRow({
  label,
  hint,
  value,
  onChange,
  last,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (next: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.divider]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {!!hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.border, true: colors.orange }} thumbColor={colors.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.sm, minHeight: '100%', paddingBottom: 40 },
  section: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    marginTop: spacing.md,
    marginLeft: spacing.xs,
  },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  hint: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular', marginTop: 2 },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 18, fontFamily: 'Inter-Regular', marginLeft: spacing.xs, marginTop: spacing.sm },
  overlay: { flex: 1, backgroundColor: 'rgba(3,25,53,0.6)', justifyContent: 'center', padding: spacing.xl },
  sheet: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, maxHeight: '80%', gap: spacing.sm },
  sheetTitle: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold', marginBottom: spacing.xs },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionText: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  close: { alignItems: 'center', paddingVertical: spacing.md },
  closeText: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  version: { color: colors.textMuted, fontSize: 12, fontFamily: 'Inter-Regular', textAlign: 'center', marginTop: spacing.lg },
});
