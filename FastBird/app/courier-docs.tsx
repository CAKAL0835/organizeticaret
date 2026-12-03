import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { IdCard, Car, FileText, Camera, CircleCheck, TriangleAlert, Clock, ShieldCheck, Check } from 'lucide-react-native';
import AppHeader from '../components/ui/AppHeader';
import { docService, CourierDoc, DocType } from '../services/ai';
import { supabase } from '../utils/supabase';
import { useI18n } from '../i18n';
import { colors, fonts, radius, card } from '../constants/theme';

const TYPES: { id: DocType; Icon: any }[] = [
  { id: 'id_card', Icon: IdCard },
  { id: 'driver_license', Icon: FileText },
  { id: 'vehicle_registration', Icon: FileText },
  { id: 'vehicle_photo', Icon: Car },
];

/** Kurye belgeleri: özel depoya yükler; yapay zeka ön kontrol yapar, son onayı yönetici verir. */
export default function CourierDocs() {
  const { t } = useI18n();
  const a = t.ai;
  const [docs, setDocs] = useState<CourierDoc[]>([]);
  const [isCourier, setIsCourier] = useState<boolean | null>(null);
  const [consent, setConsent] = useState(false);
  const [aiOn, setAiOn] = useState(false);
  const [busyType, setBusyType] = useState<DocType | null>(null);

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/auth/login'); return; }
    const { data: p } = await supabase.from('profiles').select('user_type').eq('id', user.id).maybeSingle();
    setIsCourier(p?.user_type === 'courier');
    setAiOn(await docService.analysisEnabled().catch(() => false));
    setDocs(await docService.list().catch(() => []));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pick = async (type: DocType) => {
    if (aiOn && !consent) {
      Alert.alert(t.common.warning, a.consentNeeded);
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: false });
    if (res.canceled || !res.assets?.[0]) return;
    setBusyType(type);
    try {
      await docService.upload(type, res.assets[0].uri, consent);
      await load();
    } catch {
      Alert.alert(t.common.error, a.uploadError);
    } finally {
      setBusyType(null);
    }
  };

  const statusIcon = (s: CourierDoc['status']) =>
    s === 'ai_ok' || s === 'approved' ? <CircleCheck size={16} color={colors.emeraldMid} />
      : s === 'ai_flagged' || s === 'rejected' || s === 'ai_error' ? <TriangleAlert size={16} color={colors.danger} />
        : <Clock size={16} color={colors.textMuted} />;

  return (
    <View style={styles.container}>
      <AppHeader title={a.docsTitle} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {isCourier === false ? (
          <Text style={styles.muted}>{a.onlyCouriers}</Text>
        ) : (
          <>
            <View style={[card, styles.intro]}>
              <ShieldCheck size={22} color={colors.emeraldMid} />
              <Text style={[styles.muted, { flex: 1 }]}>{a.docsIntro}</Text>
            </View>

            {aiOn ? (
              <Pressable style={styles.consent} onPress={() => setConsent(!consent)}>
                <View style={[styles.check, consent && styles.checkOn]}>{consent && <Check size={14} color="#FFFFFF" />}</View>
                <Text style={[styles.muted, { flex: 1 }]}>{a.consent}</Text>
              </Pressable>
            ) : (
              <Text style={styles.muted}>{a.analysisOff}</Text>
            )}

            <Text style={styles.section}>{a.pickType}</Text>
            {TYPES.map(({ id, Icon }) => (
              <Pressable key={id} style={[card, styles.row]} disabled={busyType !== null} onPress={() => pick(id)}>
                <View style={styles.iconBox}><Icon size={22} color={colors.primaryText} /></View>
                <Text style={styles.rowTitle}>{a.docTypes[id]}</Text>
                {busyType === id ? <ActivityIndicator color={colors.primary} /> : <Camera size={20} color={colors.primary} />}
              </Pressable>
            ))}
            {busyType && <Text style={styles.muted}>{a.uploading}</Text>}

            {docs.length === 0 ? (
              <Text style={styles.muted}>{a.empty}</Text>
            ) : (
              docs.map((d) => (
                <View key={d.id} style={[card, styles.doc]}>
                  <View style={styles.docHead}>
                    {statusIcon(d.status)}
                    <Text style={styles.rowTitle}>{a.docTypes[d.doc_type]}</Text>
                    <Text style={styles.badge}>{a.statuses[d.status]}</Text>
                  </View>
                  {!!d.ai_result?.issues?.length && d.status === 'ai_flagged' && (
                    <Text style={styles.muted}>• {d.ai_result.issues.join('\n• ')}</Text>
                  )}
                </View>
              ))
            )}
            <Text style={styles.note}>{a.reviewNote}</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  muted: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  intro: { flexDirection: 'row', gap: 10, padding: 14, alignItems: 'flex-start' },
  consent: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  section: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  doc: { padding: 14, gap: 6 },
  docHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.primaryText, backgroundColor: colors.primarySoft, paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.full, overflow: 'hidden' },
  note: { fontFamily: fonts.regular, fontSize: 12, color: colors.textSoft, textAlign: 'center', marginTop: 6 },
});
