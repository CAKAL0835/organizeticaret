import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Zap, ArrowRight, Timer, PhoneCall, Percent } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import SearchingView from '../../components/screens/SearchingView';
import { supabase } from '../../utils/supabase';
import { DISPATCH_VEHICLES } from '../../constants/vehicles';
import { colors, fonts, radius, shadows, card, type } from '../../constants/theme';
import { useI18n, useDirIcons } from '../../i18n';

/**
 * Kurye Çağır sekmesi: aktif bir talep varsa canlı arama ekranını,
 * yoksa araç seçip yeni talep başlatma ekranını gösterir.
 */
export default function KuryeCagirTab() {
  const { t } = useI18n();
  const { Fwd, Back, Chev } = useDirIcons();
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          if (!cancelled) {
            setActiveId(null);
            setLoading(false);
          }
          return;
        }
        const { data } = await supabase
          .from('courier_requests')
          .select('id')
          .eq('requester_id', user.id)
          .in('status', ['searching', 'accepted'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (!cancelled) {
          setActiveId(data?.id ?? null);
          setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, []),
  );

  return (
    <View style={styles.container}>
      <AppHeader title={t.titles.call} />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : activeId ? (
        <SearchingView requestId={activeId} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.hero}>
            <View style={styles.pill}>
              <Zap size={12} color={colors.primaryText} fill={colors.primaryText} />
              <Text style={styles.pillText}>{t.call.pill}</Text>
            </View>
            <Text style={type.h1}>{t.call.heading}</Text>
            <Text style={[type.bodySm, { marginTop: 4 }]}>
              {t.call.sub}
            </Text>
            <View style={styles.features}>
              {[Timer, PhoneCall, Percent].map((Icon, i) => ({ Icon, ...t.call.features[i] })).map((f) => (
                <View key={f.title} style={styles.feature}>
                  <f.Icon size={18} color={colors.primary} />
                  <Text style={styles.featureTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{f.title}</Text>
                  <Text style={styles.featureSub} numberOfLines={2}>{f.sub}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.grid}>
            {DISPATCH_VEHICLES.map((v) => (
              <Pressable
                key={v.id}
                style={[card, styles.vehicle]}
                onPress={() => router.push({ pathname: '/request/create', params: { preselectedType: v.id } })}
              >
                <View style={styles.vehicleIcon}>
                  <v.Icon size={22} color={colors.primaryText} />
                </View>
                <Text style={styles.vehicleName}>{t.vehicles[v.id].name}</Text>
                <Text style={styles.vehicleDesc} numberOfLines={1}>{t.vehicles[v.id].desc}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.cta} onPress={() => router.push('/request/create')}>
            <Text style={styles.ctaText}>{t.call.newRequest}</Text>
            <Fwd size={20} color="#FFFFFF" />
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 16, paddingBottom: 32 },
  hero: { backgroundColor: colors.cardTint, borderRadius: radius.xl, padding: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  pillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.primaryText, letterSpacing: 0.4 },
  features: { flexDirection: 'row', gap: 8, marginTop: 14 },
  feature: { flex: 1, flexBasis: 0, minWidth: 0, justifyContent: 'flex-start', backgroundColor: colors.card, borderRadius: radius.lg, padding: 10, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: colors.border },
  featureTitle: { alignSelf: 'stretch', textAlign: 'center', fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  featureSub: { alignSelf: 'stretch', textAlign: 'center', fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  vehicle: { width: '48.5%', padding: 12, gap: 2 },
  vehicleIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  vehicleName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  vehicleDesc: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary, borderRadius: radius.xl, height: 52, ...shadows.glow },
  ctaText: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
});
