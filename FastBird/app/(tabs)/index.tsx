import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Store, Zap, ArrowRight, Truck, Crown, X, CarFront, BusFront } from 'lucide-react-native';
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

export default function HomeScreen() {
  const { t } = useI18n();
  const focused = useIsFocused();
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
      {focused && <StatusBar style="light" />}
      <AppHeader title={t.titles.home} variant="dark" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <CourierOnlineToggle />

        {/* Ana eylem */}
        <LinearGradient colors={['#1A2332', '#141A25', '#2A170C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.rowBetween}>
            <View style={[styles.row, { flexShrink: 1 }]}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>
                {onlineCount ? fmt(t.home.onlineCount, { count: onlineCount }) : t.home.onlineNone}
              </Text>
            </View>
            <View style={styles.freePill}>
              <Text style={styles.freeText}>{t.home.free}</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>{t.home.greeting}</Text>
          <Text style={styles.heroText}>
            {t.home.introBefore}
            <Text style={styles.accent}>{t.home.introAccent}</Text>
            {t.home.introAfter}
          </Text>
          <Pressable style={({ pressed }) => [styles.cta, pressed && styles.pressed]} onPress={() => router.push('/(tabs)/kurye-cagir')}>
            <View style={styles.ctaIcon}>
              <Truck size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ctaTitle}>{t.home.ctaTitle}</Text>
              <Text style={styles.ctaSub}>{t.home.ctaSub}</Text>
            </View>
            <Fwd size={22} color="#FFFFFF" />
          </Pressable>
        </LinearGradient>

        {/* Kategoriler: uygulama ikonları gibi 3'lü ızgara */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>{t.home.categories}</Text>
          <Text style={styles.sectionMeta}>{fmt(t.home.fleetCount, { count: DISPATCH_VEHICLES.length })}</Text>
        </View>
        <View style={styles.grid}>
          {DISPATCH_VEHICLES.map((v) => {
            const popular = v.id === 'motorcycle';
            return (
              <Pressable
                key={v.id}
                style={({ pressed }) => [styles.tile, popular && styles.tilePopular, pressed && styles.pressed]}
                onPress={() => router.push({ pathname: '/request/create', params: { preselectedType: v.id } })}
              >
                <View style={[styles.tileIcon, popular && { backgroundColor: colors.primary }]}>
                  <v.Icon size={24} color={popular ? '#FFFFFF' : colors.primary} />
                </View>
                <Text style={styles.tileName} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{t.vehicles[v.id].short}</Text>
              </Pressable>
            );
          })}
        </View>

        {campaign && (
          <View style={styles.campaign}>
            <Text style={styles.campaignTitle}>{campaign.title}</Text>
            <Text style={styles.campaignText}>{campaign.description}</Text>
          </View>
        )}

        {/* Slider (5 sn) */}
        <ImageBackground
          source={slide.imageUrl ? { uri: slide.imageUrl } : undefined}
          style={styles.slider}
          imageStyle={{ borderRadius: radius.xxl }}
        >
          <LinearGradient
            colors={slide.imageUrl ? ['rgba(11,15,23,0.35)', 'rgba(11,15,23,0.92)'] : ['#FF6600', '#B84300']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.sliderInner}
          >
            <View style={styles.rowBetween}>
              <View style={styles.sliderBadge}>
                <Zap size={12} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={styles.sliderBadgeText}>{slide.badge ?? 'FastBird'}</Text>
              </View>
              <MotorcycleIcon size={34} color="rgba(255,255,255,0.6)" />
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

        {/* VIP: yan yana iki kart */}
        <View style={styles.sectionHead}>
          <View style={[styles.row, { flexShrink: 1 }]}>
            <Crown size={20} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.sectionTitle}>{t.home.vipTitle}</Text>
          </View>
          <Text style={styles.vipBadgeText}>{t.home.vipBadge}</Text>
        </View>
        <View style={styles.vipWrap}>
          {[
            { type: 'car', ...t.home.vipCar, Icon: CarFront },
            { type: 'minibus', ...t.home.vipMinibus, Icon: BusFront },
          ].map((item) => (
            <Pressable
              key={item.type}
              style={({ pressed }) => [styles.vipCard, pressed && styles.pressed]}
              onPress={() => router.push({ pathname: '/vip-request/create', params: { type: item.type } })}
            >
              <View style={styles.vipIcon}>
                <item.Icon size={24} color="#FBBF24" />
              </View>
              <Text style={styles.vipRowTitle}>{item.title}</Text>
              <Text style={styles.vipTag}>{item.tag}</Text>
              <Text style={styles.vipRowText} numberOfLines={4}>{item.text}</Text>
            </Pressable>
          ))}
        </View>

        {/* Nasıl çalışır: yana kaydırmalı */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>{t.home.howTitle}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stepScroll} contentContainerStyle={styles.stepRow}>
          {t.home.steps.map((s, i) => (
            <View key={i} style={styles.step}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.stepText}>{s.text}</Text>
            </View>
          ))}
        </ScrollView>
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

const dark = { bg: '#0B0F17', surface: '#151B26', line: '#242D3D', text: '#F8FAFC', muted: '#94A3B8' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  scroll: { padding: 16, paddingBottom: 96, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  accent: { color: colors.primary, fontFamily: fonts.bold },

  hero: { borderRadius: radius.xxl, padding: 18, borderWidth: 1, borderColor: dark.line, gap: 10 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34D399' },
  liveText: { flexShrink: 1, fontFamily: fonts.semibold, fontSize: 12, color: dark.muted },
  freePill: { backgroundColor: 'rgba(52,211,153,0.14)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  freeText: { fontFamily: fonts.bold, fontSize: 10, color: '#6EE7B7', letterSpacing: 0.4 },
  heroTitle: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: dark.text },
  heroText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: '#CBD5E1' },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.primary, borderRadius: radius.xl, padding: 14, marginTop: 6, ...shadows.glow },
  ctaIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  ctaTitle: { fontFamily: fonts.bold, fontSize: 16, color: '#FFFFFF' },
  ctaSub: { fontFamily: fonts.medium, fontSize: 12, color: '#FFE3D1' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 6 },
  sectionTitle: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 18, color: dark.text },
  sectionMeta: { fontFamily: fonts.medium, fontSize: 12, color: dark.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  tile: { width: '23.5%', minHeight: 94, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 3, backgroundColor: dark.surface, borderRadius: 18, borderWidth: 1, borderColor: dark.line },
  tilePopular: { borderColor: colors.primary, backgroundColor: '#22170F' },
  tileIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,102,0,0.12)', alignItems: 'center', justifyContent: 'center' },
  tileName: { alignSelf: 'stretch', textAlign: 'center', fontFamily: fonts.semibold, fontSize: 11, color: dark.text },

  campaign: { backgroundColor: '#22170F', borderRadius: radius.xl, padding: 16, borderWidth: 1, borderColor: '#5A2E0F' },
  campaignTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.primary },
  campaignText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: '#E2E8F0', marginTop: 4 },

  slider: { height: 160, borderRadius: radius.xxl },
  sliderInner: { flex: 1, borderRadius: radius.xxl, padding: 16, justifyContent: 'space-between' },
  sliderBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  sliderBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#FFFFFF' },
  sliderTitle: { fontFamily: fonts.bold, fontSize: 19, color: '#FFFFFF' },
  sliderText: { fontFamily: fonts.medium, fontSize: 12, color: '#FFF1E8', marginTop: 2, paddingRight: 48 },
  dots: { position: 'absolute', right: 14, bottom: 12, flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  dotActive: { width: 18, backgroundColor: '#FFFFFF' },

  vipWrap: { flexDirection: 'row', gap: 10 },
  vipCard: { flex: 1, minWidth: 0, gap: 6, padding: 14, backgroundColor: dark.surface, borderRadius: 20, borderWidth: 1, borderColor: '#4A3B14' },
  vipIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: 'rgba(251,191,36,0.12)', alignItems: 'center', justifyContent: 'center' },
  vipBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#FBBF24' },
  vipRowTitle: { fontFamily: fonts.semibold, fontSize: 14, color: dark.text },
  vipTag: { fontFamily: fonts.bold, fontSize: 11, color: '#FFB596' },
  vipRowText: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16, color: dark.muted },

  stepScroll: { marginHorizontal: -16 },
  stepRow: { paddingHorizontal: 16, gap: 10 },
  step: { width: 200, gap: 8, padding: 14, backgroundColor: dark.surface, borderRadius: 20, borderWidth: 1, borderColor: dark.line },
  stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.bold, color: '#FFFFFF', fontSize: 13 },
  stepTitle: { fontFamily: fonts.semibold, fontSize: 14, color: dark.text },
  stepText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: dark.muted },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,33,55,0.5)', justifyContent: 'center', padding: 24 },
  modal: { ...card, padding: 20 },
  modalClose: { position: 'absolute', right: 12, top: 12, padding: 4, zIndex: 1 },
  modalBtn: { flex: 1, borderRadius: radius.lg, paddingVertical: 13, alignItems: 'center' },
  modalBtnText: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF' },
});
