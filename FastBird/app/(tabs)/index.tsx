import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Store, Zap, ArrowRight, Truck, Crown, CircleHelp, X, CarFront, BusFront } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import MotorcycleIcon from '../../components/ui/MotorcycleIcon';
import CourierOnlineToggle from '../../components/CourierOnlineToggle';
import { supabase } from '../../utils/supabase';
import { dispatchService } from '../../services/dispatch';
import { DISPATCH_VEHICLES } from '../../constants/vehicles';
import { colors, fonts, radius, shadows, type, card } from '../../constants/theme';
import { useI18n, fmt, useDirIcons } from '../../i18n';

interface Slide {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  badge?: string;
}

const STEP_COLORS = [colors.primary, colors.navy, colors.emeraldMid];

export default function HomeScreen() {
  const { t } = useI18n();
  const { Fwd, Back, Chev } = useDirIcons();
  // Supabase'de aktif slayt yoksa çeviri dosyasındaki varsayılanlar gösterilir
  const defaultSlides: Slide[] = t.home.slides.map((s, i) => ({ id: `d${i}`, ...s }));
  const [remoteSlides, setRemoteSlides] = useState<Slide[] | null>(null);
  const slides = remoteSlides ?? defaultSlides;
  const [slideIndex, setSlideIndex] = useState(0);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [showCourierWarning, setShowCourierWarning] = useState(false);
  const [campaign, setCampaign] = useState<{ title: string; description: string } | null>(null);

  useEffect(() => {
    loadSlides();
    loadCampaign();
    checkCourierStatus();
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatchService.countOnlineCouriers().then(setOnlineCount);
    }, []),
  );

  // 5 saniyede bir dönen slider
  useEffect(() => {
    const t = setInterval(() => setSlideIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  const loadSlides = async () => {
    try {
      const { data, error } = await supabase
        .from('slides')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });
      if (!error && data && data.length > 0) {
        setRemoteSlides(data.map((s: any) => ({ id: s.id, title: s.title, content: s.content, imageUrl: s.image_url })));
      }
    } catch (e) {
      console.log('Slides error:', e);
    }
  };

  const loadCampaign = async () => {
    try {
      const { data } = await supabase
        .from('campaigns')
        .select('title, description, is_active, show_banner')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data?.show_banner) setCampaign({ title: data.title, description: data.description });
    } catch (e) {
      console.log('Campaign error:', e);
    }
  };

  const checkCourierStatus = async () => {
    // Kurye hesabı ama aktif üyeliği yoksa uyar (durum veritabanından okunur; yeniden kurulumda kaybolmaz)
    const dontShow = await AsyncStorage.getItem('dontShowCourierWarning');
    if (dontShow === 'true') return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from('profiles').select('user_type').eq('id', user.id).maybeSingle();
    if (profile?.user_type !== 'courier') return;
    const { data: status } = await supabase
      .from('courier_status')
      .select('membership_expires_at')
      .eq('courier_id', user.id)
      .maybeSingle();
    const active = status?.membership_expires_at && new Date(status.membership_expires_at) > new Date();
    if (!active) setShowCourierWarning(true);
  };

  const slide = slides[slideIndex % slides.length];

  return (
    <View style={styles.container}>
      <AppHeader title={t.titles.home} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <CourierOnlineToggle />

        {/* İş ortağı kartı */}
        <View style={styles.partnerCard}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <View style={styles.partnerIcon}>
                <Store size={16} color="#FFFFFF" />
              </View>
              <Text style={styles.partnerLabel}>{t.home.partnerLabel}</Text>
            </View>
            <View style={styles.freePill}>
              <View style={styles.freeDot} />
              <Text style={styles.freeText}>{t.home.free}</Text>
            </View>
          </View>
          <Text style={styles.partnerTitle}>{t.home.greeting}</Text>
          <Text style={styles.partnerText}>
            {t.home.introBefore}
            <Text style={styles.accent}>{t.home.introAccent}</Text>
            {t.home.introAfter}
          </Text>
          {onlineCount !== null && (
            <View style={[styles.row, { marginTop: 10 }]}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                {onlineCount > 0 ? fmt(t.home.onlineCount, { count: onlineCount }) : t.home.onlineNone}
              </Text>
            </View>
          )}
        </View>

        {/* Slider (5 sn) */}
        <ImageBackground
          source={slide.imageUrl ? { uri: slide.imageUrl } : undefined}
          style={styles.slider}
          imageStyle={{ borderRadius: radius.xl }}
        >
          <LinearGradient
            colors={slide.imageUrl ? ['rgba(13,33,55,0.35)', 'rgba(13,33,55,0.92)'] : ['#1B3350', '#0D2137', '#3A2418']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sliderInner}
          >
            <View style={styles.rowBetween}>
              <View style={styles.sliderBadge}>
                <Zap size={12} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={styles.sliderBadgeText}>{slide.badge ?? 'FastBird'}</Text>
              </View>
              <MotorcycleIcon size={30} color="rgba(255,255,255,0.45)" />
            </View>
            <View>
              <Text style={styles.sliderTitle}>{slide.title}</Text>
              <Text style={styles.sliderText} numberOfLines={2}>{slide.content}</Text>
            </View>
            <View style={styles.dots}>
              {slides.map((s, i) => (
                <View key={s.id} style={[styles.dot, i === slideIndex % slides.length && styles.dotActive]} />
              ))}
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* Hemen kurye çağır */}
        <Pressable style={styles.cta} onPress={() => router.push('/(tabs)/kurye-cagir')}>
          <View style={styles.ctaIcon}>
            <Truck size={20} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaTitle}>{t.home.ctaTitle}</Text>
            <Text style={styles.ctaSub}>{t.home.ctaSub}</Text>
          </View>
          <Fwd size={22} color="#FFFFFF" />
        </Pressable>

        {campaign && (
          <View style={styles.campaign}>
            <Text style={styles.campaignTitle}>{campaign.title}</Text>
            <Text style={styles.campaignText}>{campaign.description}</Text>
          </View>
        )}

        {/* Kategoriler */}
        <View style={styles.sectionHead}>
          <View style={styles.row}>
            <Truck size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>{t.home.categories}</Text>
          </View>
          <Text style={styles.sectionMeta}>{fmt(t.home.fleetCount, { count: DISPATCH_VEHICLES.length })}</Text>
        </View>
        <View style={styles.grid}>
          {DISPATCH_VEHICLES.map((v) => {
            const popular = v.id === 'motorcycle';
            return (
              <Pressable
                key={v.id}
                style={[styles.catCard, popular && styles.catCardPopular]}
                onPress={() => router.push({ pathname: '/request/create', params: { preselectedType: v.id } })}
              >
                <View style={styles.rowBetween}>
                  <View style={[styles.catIcon, popular && { backgroundColor: colors.primary }]}>
                    <v.Icon size={22} color={popular ? '#FFFFFF' : colors.primaryText} />
                  </View>
                  {popular && (
                    <View style={styles.popularPill}>
                      <Text style={styles.popularText}>{t.home.popular}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.catName}>{t.vehicles[v.id].name}</Text>
                <Text style={styles.catDesc} numberOfLines={2}>{t.vehicles[v.id].desc}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* VIP */}
        <View style={styles.vipCard}>
          <View style={styles.rowBetween}>
            <View style={styles.row}>
              <Crown size={22} color="#FBBF24" fill="#FBBF24" />
              <Text style={styles.vipTitle}>{t.home.vipTitle}</Text>
            </View>
            <View style={styles.vipBadge}>
              <Text style={styles.vipBadgeText}>{t.home.vipBadge}</Text>
            </View>
          </View>
          <Text style={styles.vipText}>{t.home.vipText}</Text>
          {[
            { type: 'car', ...t.home.vipCar, Icon: CarFront },
            { type: 'minibus', ...t.home.vipMinibus, Icon: BusFront },
          ].map((item) => (
            <Pressable
              key={item.type}
              style={styles.vipRow}
              onPress={() => router.push({ pathname: '/vip-request/create', params: { type: item.type } })}
            >
              <View style={styles.vipIcon}>
                <item.Icon size={20} color="#CBD5E1" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.vipRowTitle}>{item.title}</Text>
                  <Text style={styles.vipTag}>{item.tag}</Text>
                </View>
                <Text style={styles.vipRowText}>{item.text}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Nasıl çalışır */}
        <View style={styles.howCard}>
          <View style={[styles.row, { marginBottom: 14 }]}>
            <CircleHelp size={20} color={colors.primaryText} />
            <Text style={styles.sectionTitle}>{t.home.howTitle}</Text>
          </View>
          {t.home.steps.map((s, i) => (
            <View key={i} style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: STEP_COLORS[i % STEP_COLORS.length] }]}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepText}>{s.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Kurye üyeliği hatırlatma */}
      <Modal visible={showCourierWarning} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Pressable style={styles.modalClose} onPress={() => setShowCourierWarning(false)}>
              <X size={20} color={colors.textMuted} />
            </Pressable>
            <Text style={type.h2}>{t.home.courierWarnTitle}</Text>
            <Text style={[type.bodySm, { marginTop: 6 }]}>
              {t.home.courierWarnText}
            </Text>
            <View style={[styles.row, { marginTop: 18, gap: 10 }]}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: colors.chip }]}
                onPress={async () => {
                  await AsyncStorage.setItem('dontShowCourierWarning', 'true');
                  setShowCourierWarning(false);
                }}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>{t.home.dontShowAgain}</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  setShowCourierWarning(false);
                  router.push('/(tabs)/kurye-ol');
                }}
              >
                <Text style={styles.modalBtnText}>{t.common.continue}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  accent: { color: colors.primaryText, fontFamily: fonts.bold },

  partnerCard: { backgroundColor: colors.cardTint, borderRadius: radius.xl, padding: 16, borderWidth: 1, borderColor: colors.cardTint2 },
  partnerIcon: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  partnerLabel: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.8, color: colors.primaryText },
  freePill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.emeraldBadge, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  freeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.emerald },
  freeText: { fontFamily: fonts.bold, fontSize: 10, color: colors.emerald, letterSpacing: 0.4 },
  partnerTitle: { ...type.h2, marginTop: 12 },
  partnerText: { ...type.body, fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 21 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  liveText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted },

  slider: { height: 150, borderRadius: radius.xl, ...shadows.float },
  sliderInner: { flex: 1, borderRadius: radius.xl, padding: 16, justifyContent: 'space-between' },
  sliderBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  sliderBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  sliderTitle: { fontFamily: fonts.bold, fontSize: 20, color: '#FFFFFF' },
  sliderText: { fontFamily: fonts.medium, fontSize: 12, color: '#E2E8F0', marginTop: 2 },
  dots: { position: 'absolute', right: 14, bottom: 12, flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 18, backgroundColor: colors.primary },

  cta: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.primary, borderRadius: radius.xl, padding: 14, ...shadows.glow },
  ctaIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  ctaTitle: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
  ctaSub: { fontFamily: fonts.medium, fontSize: 12, color: '#FFE3D1' },

  campaign: { backgroundColor: colors.primarySoft, borderRadius: radius.xl, padding: 16, borderWidth: 1, borderColor: colors.primarySoftBorder },
  campaignTitle: { ...type.h3, color: colors.primaryText },
  campaignText: { ...type.bodySm, color: colors.text, marginTop: 4 },

  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { ...type.h2 },
  sectionMeta: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: { width: '48.5%', backgroundColor: colors.cardTint, borderRadius: radius.lg, padding: 12, minHeight: 112, gap: 4 },
  catCardPopular: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primarySoftBorder },
  catIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  popularPill: { backgroundColor: colors.primaryText, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  popularText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  catName: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  catDesc: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },

  vipCard: { backgroundColor: colors.navy, borderRadius: radius.xl, padding: 16, gap: 12, ...shadows.float },
  vipTitle: { fontFamily: fonts.bold, fontSize: 19, color: '#FFFFFF' },
  vipBadge: { backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  vipBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  vipText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: '#CBD5E1' },
  vipRow: { flexDirection: 'row', gap: 12, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: radius.lg, padding: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  vipIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  vipRowTitle: { fontFamily: fonts.semibold, fontSize: 15, color: '#FFFFFF' },
  vipTag: { fontFamily: fonts.bold, fontSize: 11, color: '#FFB596' },
  vipRowText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: '#CBD5E1', marginTop: 2 },

  howCard: { backgroundColor: colors.cardTint, borderRadius: radius.xl, padding: 16 },
  step: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.bold, color: '#FFFFFF', fontSize: 13 },
  stepTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  stepText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: 2 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,33,55,0.5)', justifyContent: 'center', padding: 24 },
  modal: { ...card, padding: 20 },
  modalClose: { position: 'absolute', right: 12, top: 12, padding: 4, zIndex: 1 },
  modalBtn: { flex: 1, borderRadius: radius.lg, paddingVertical: 13, alignItems: 'center' },
  modalBtnText: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF' },
});
