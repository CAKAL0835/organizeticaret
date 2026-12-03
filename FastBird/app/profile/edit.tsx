import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import ProvinceDistrictFields from '../../components/ui/ProvinceDistrictFields';
import { isDistrictOf } from '../../constants/turkeyLocations';
import { supabase } from '../../utils/supabase';
import { updateProfileRow } from '../../services/auth';
import { useI18n } from '../../i18n';
import { colors, fonts, radius, shadows, card } from '../../constants/theme';

interface Form {
  full_name: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string;
  street: string;
  building_number: string;
}

export default function EditProfileScreen() {
  const { t } = useI18n();
  const p = t.profileEdit;
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [form, setForm] = useState<Form>({ full_name: '', phone: '', city: '', district: '', neighborhood: '', street: '', building_number: '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);
      setEmail(user.email ?? '');
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (error) Alert.alert(t.common.error, p.loadFailed);
      if (data) {
        setForm({
          full_name: data.full_name ?? '',
          phone: data.phone ?? '',
          city: data.city ?? '',
          district: data.district ?? '',
          neighborhood: data.neighborhood ?? '',
          street: data.street ?? '',
          building_number: data.building_number ?? '',
        });
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!userId) return;
    if (!form.full_name.trim()) {
      Alert.alert(t.common.error, p.nameRequired);
      return;
    }
    if (newPassword || confirmPassword) {
      if (newPassword.length < 6) {
        Alert.alert(t.common.error, p.passwordShort);
        return;
      }
      if (newPassword !== confirmPassword) {
        Alert.alert(t.common.error, p.passwordsMismatch);
        return;
      }
    }

    setSaving(true);
    try {
      const error = await updateProfileRow(userId, {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim() || null,
        district: form.district.trim() || null,
        neighborhood: form.neighborhood.trim() || null,
        street: form.street.trim() || null,
        building_number: form.building_number.trim() || null,
      });
      if (error) throw error;

      if (newPassword) {
        const { error: pwError } = await supabase.auth.updateUser({ password: newPassword });
        if (pwError) throw pwError;
      }

      Alert.alert(t.auth.success, p.saved, [{ text: t.common.ok, onPress: () => router.back() }]);
    } catch (e: any) {
      Alert.alert(t.common.error, e?.message || p.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const Field = ({
    label,
    value,
    onChange,
    keyboardType,
    editable = true,
    note,
  }: {
    label: string;
    value: string;
    onChange?: (v: string) => void;
    keyboardType?: 'default' | 'phone-pad' | 'email-address';
    editable?: boolean;
    note?: string;
  }) => (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChange}
        editable={editable}
        keyboardType={keyboardType}
        placeholder={label}
        placeholderTextColor={colors.textSoft}
      />
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader title={p.title} onBack={() => router.back()} />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : !userId ? (
        <View style={styles.scroll}>
          <Text style={styles.note}>{t.profile.notLoggedIn}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[card, styles.section]}>
            <Text style={styles.sectionTitle}>{p.personal}</Text>
            {Field({ label: p.fullName, value: form.full_name, onChange: set('full_name') })}
            {Field({ label: p.email, value: email, editable: false, note: p.emailNote })}
            {Field({ label: p.phone, value: form.phone, onChange: set('phone'), keyboardType: 'phone-pad' })}
          </View>

          <View style={[card, styles.section]}>
            <Text style={styles.sectionTitle}>{p.location}</Text>
            <ProvinceDistrictFields
              city={form.city}
              district={form.district}
              onChange={({ city, district }) => setForm((f) => ({ ...f, city, district }))}
            />
            {Field({ label: p.neighborhood, value: form.neighborhood, onChange: set('neighborhood') })}
            {Field({ label: p.street, value: form.street, onChange: set('street') })}
            {Field({ label: p.building, value: form.building_number, onChange: set('building_number') })}
          </View>

          <View style={[card, styles.section]}>
            <Text style={styles.sectionTitle}>{p.password}</Text>
            <Text style={styles.note}>{p.passwordNote}</Text>
            <View style={{ gap: 6 }}>
              <Text style={styles.label}>{p.newPassword}</Text>
              <View style={styles.pwRow}>
                <TextInput
                  style={[styles.input, { flex: 1, borderWidth: 0 }]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPassword}
                  placeholder={p.newPassword}
                  placeholderTextColor={colors.textSoft}
                />
                <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8} style={{ paddingHorizontal: 12 }}>
                  {showPassword ? <EyeOff size={18} color={colors.textMuted} /> : <Eye size={18} color={colors.textMuted} />}
                </Pressable>
              </View>
            </View>
            <View style={{ gap: 6 }}>
              <Text style={styles.label}>{p.confirmPassword}</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                placeholder={p.confirmPassword}
                placeholderTextColor={colors.textSoft}
              />
            </View>
          </View>

          <Pressable style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={save} disabled={saving}>
            {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveText}>{p.save}</Text>}
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  section: { padding: 16, gap: 12 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    height: 48,
  },
  inputDisabled: { color: colors.textMuted, backgroundColor: colors.chip },
  note: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  pwRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  saveBtn: { backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, alignItems: 'center', justifyContent: 'center', ...shadows.glow },
  saveText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
});
