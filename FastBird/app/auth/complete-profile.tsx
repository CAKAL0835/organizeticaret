import { clearLocalSession } from '../../utils/session';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Logo from '../../components/Logo';
import { supabase } from '../../utils/supabase';
import { getSessionState } from '../../services/googleAuth';
import { insertProfileRow } from '../../services/auth';
import ProvinceDistrictFields from '../../components/ui/ProvinceDistrictFields';
import { isDistrictOf } from '../../constants/turkeyLocations';
import { useI18n, fmt } from '../../i18n';
import { colors, fonts, radius, shadows, card } from '../../constants/theme';

type UserType = 'business' | 'courier';
type AddressType = 'fixed' | 'variable';

/**
 * Google ile giriş yapan yeni kullanıcının, Google'ın vermediği bilgileri
 * (hesap türü, telefon, adres) doldurduğu kayıt formu. Doldurmadan uygulamaya geçilemez.
 */
export default function CompleteProfileScreen() {
  const { t } = useI18n();
  const a = t.auth;
  const r = t.register;
  const s = t.social;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState<UserType | ''>('');
  const [addressType, setAddressType] = useState<AddressType | ''>('');
  const [form, setForm] = useState({ fullName: '', phone: '', city: '', district: '', neighborhood: '', street: '', buildingNumber: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Düğmenin hemen üstünde gösterilen genel hata (web'de Alert görünmediği için ayrıca şart)
  const [formError, setFormError] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const cardY = useRef(0);
  const fieldY = useRef<Record<string, number>>({});
  const track = (key: string) => ({ onLayout: (e: any) => { fieldY.current[key] = e.nativeEvent.layout.y; } });

  useEffect(() => {
    (async () => {
      const state = await getSessionState();
      if (!state.signedIn) {
        router.replace('/auth/login');
        return;
      }
      if (state.hasProfile) {
        // Profil zaten tamamsa forma gerek yok
        await AsyncStorage.multiSet([['isLoggedIn', 'true'], ['userType', state.userType ?? 'business'], ['userId', state.userId]]);
        router.replace('/(tabs)');
        return;
      }
      setUserId(state.userId);
      setEmail(state.email);
      setForm((f) => ({ ...f, fullName: state.name }));
      setLoading(false);
    })();
  }, []);

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
  };

  const needsAddress = userType === 'courier' || (userType === 'business' && addressType === 'fixed');
  const needsStreet = userType === 'business' && addressType === 'fixed';

  const validate = () => {
    const e: Record<string, string> = {};
    if (!userType) e.userType = r.userTypeRequired;
    if (userType === 'business' && !addressType) e.addressType = r.addressTypeRequired;
    if (!form.fullName.trim()) e.fullName = a.fullNameRequired;
    if (!form.phone.trim()) e.phone = a.phoneRequired;
    else if (!/^\+?[0-9]{7,15}$/.test(form.phone.replace(/[\s\-()]/g, ''))) e.phone = r.phoneInvalid;
    if (needsAddress) {
      if (!form.city.trim()) e.city = a.cityRequired;
      if (!form.district.trim() || !isDistrictOf(form.city, form.district)) e.district = a.districtRequired;
      if (!form.neighborhood.trim()) e.neighborhood = a.neighborhoodRequired;
    }
    if (needsStreet) {
      if (!form.street.trim()) e.street = r.streetRequired;
      if (!form.buildingNumber.trim()) e.buildingNumber = r.buildingRequired;
    }
    setErrors(e);
    const keys = Object.keys(e);
    if (keys.length) {
      // Sayfa sırasına göre ilk hatalı alana kaydır ve hatayı düğmenin üstünde göster
      const order = ['userType', 'addressType', 'fullName', 'phone', 'city', 'district', 'neighborhood', 'street', 'buildingNumber'];
      const first = order.find((k) => e[k]) ?? keys[0];
      setFormError(e[first]);
      const y = (fieldY.current[first] ?? 0) + cardY.current - 24;
      scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: true });
    } else {
      setFormError('');
    }
    return keys.length === 0;
  };

  const submit = async () => {
    if (!userId) return;
    if (!validate()) {
      Alert.alert(a.error, r.fillRequired);
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const error = await insertProfileRow({
        id: userId,
        email,
        full_name: form.fullName.trim(),
        phone: form.phone.trim(),
        user_type: userType,
        city: needsAddress ? form.city.trim() : null,
        district: needsAddress ? form.district.trim() : null,
        neighborhood: needsAddress ? form.neighborhood.trim() : null,
        address_type: userType === 'business' ? addressType : null,
        street: needsStreet ? form.street.trim() : null,
        building_number: needsStreet ? form.buildingNumber.trim() : null,
      });
      if (error) throw error;
      await AsyncStorage.multiSet([['isLoggedIn', 'true'], ['userType', userType], ['userId', userId]]);
      router.replace('/(tabs)');
    } catch (e: any) {
      const msg = e?.message ? `${s.saveFailed} (${e.message})` : s.saveFailed;
      setFormError(msg);
      Alert.alert(a.error, msg);
    } finally {
      setSaving(false);
    }
  };

  const useOtherAccount = async () => {
    await supabase.auth.signOut().catch(() => {});
    await clearLocalSession();
    router.replace('/welcome');
  };

  const Input = (key: keyof typeof form, placeholder: string, extra: object = {}) => (
    <View style={{ gap: 4 }} {...track(key)}>
      <TextInput
        style={[styles.input, !!errors[key] && styles.inputError]}
        value={form[key]}
        onChangeText={set(key)}
        placeholder={placeholder}
        placeholderTextColor={colors.textSoft}
        {...extra}
      />
      {!!errors[key] && <Text style={styles.error}>{errors[key]}</Text>}
    </View>
  );

  const Choice = (on: boolean, label: string, onPress: () => void) => (
    <Pressable style={[styles.choice, on && styles.choiceOn]} onPress={onPress}>
      <Text style={[styles.choiceText, on && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  );

  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={{ alignItems: 'center' }}>
        <Logo width={180} height={68} />
      </View>

      <View style={[card, styles.form]} onLayout={(e) => { cardY.current = e.nativeEvent.layout.y; }}>
        <Text style={styles.title}>{s.completeTitle}</Text>
        <Text style={styles.subtitle}>{s.completeSubtitle}</Text>
        <View style={styles.emailPill}>
          <Text style={styles.emailText} numberOfLines={1}>{fmt(s.signedInAs, { email })}</Text>
        </View>

        <Text style={styles.section} {...track('userType')}>{r.accountType}</Text>
        <View style={styles.row}>
          {Choice(userType === 'business', r.business, () => { setUserType('business'); setErrors((e) => ({ ...e, userType: '' })); })}
          {Choice(userType === 'courier', r.courier, () => { setUserType('courier'); setAddressType(''); setErrors((e) => ({ ...e, userType: '' })); })}
        </View>
        {!!errors.userType && <Text style={styles.error}>{errors.userType}</Text>}

        {userType === 'business' && (
          <>
            <Text style={styles.section} {...track('addressType')}>{r.addressType}</Text>
            <View style={styles.row}>
              {Choice(addressType === 'fixed', r.fixedAddress, () => { setAddressType('fixed'); setErrors((e) => ({ ...e, addressType: '' })); })}
              {Choice(addressType === 'variable', r.variableLocation, () => { setAddressType('variable'); setErrors((e) => ({ ...e, addressType: '' })); })}
            </View>
            {!!errors.addressType && <Text style={styles.error}>{errors.addressType}</Text>}
            {addressType === 'variable' && (
              <View style={styles.info}>
                <Text style={styles.infoText}>{r.variableInfo}</Text>
              </View>
            )}
          </>
        )}

        {Input('fullName', a.fullName)}
        {Input('phone', r.phonePlaceholder, { keyboardType: 'phone-pad' })}

        {needsAddress && (
          <>
            <View {...track('city')}>
            <ProvinceDistrictFields
              city={form.city}
              district={form.district}
              cityError={errors.city}
              districtError={errors.district}
              onChange={({ city, district }) => {
                setForm((f) => ({ ...f, city, district }));
                setErrors((e) => ({ ...e, city: '', district: '' }));
              }}
            />
            </View>
            {Input('neighborhood', a.neighborhood)}
          </>
        )}
        {needsStreet && (
          <>
            {Input('street', r.street)}
            {Input('buildingNumber', r.building)}
          </>
        )}

        {!!formError && (
          <View style={styles.formError}>
            <Text style={styles.formErrorText}>{formError}</Text>
          </View>
        )}
        <Pressable style={[styles.submit, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>{s.submit}</Text>}
        </Pressable>
        <Pressable style={styles.other} onPress={useOtherAccount}>
          <Text style={styles.otherText}>{s.useOther}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 18 },
  form: { padding: 20, gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text, textAlign: 'center' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textMuted, textAlign: 'center' },
  emailPill: { alignSelf: 'center', backgroundColor: colors.cardTint2, borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 6, maxWidth: '100%' },
  emailText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.navy },
  section: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, marginTop: 4 },
  row: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1, backgroundColor: colors.chip, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' },
  choiceOn: { backgroundColor: colors.primary },
  choiceText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  info: { backgroundColor: colors.infoSoft, borderRadius: radius.lg, padding: 12 },
  infoText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.navy },
  input: { fontFamily: fonts.regular, fontSize: 15, color: colors.text, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, paddingHorizontal: 14, height: 50 },
  inputError: { borderColor: colors.danger },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.danger },
  formError: { backgroundColor: colors.dangerSoft, borderRadius: radius.lg, padding: 12 },
  formErrorText: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.danger, textAlign: 'center' },
  submit: { backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 6, ...shadows.glow },
  submitText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
  other: { alignItems: 'center', paddingVertical: 8 },
  otherText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
});
