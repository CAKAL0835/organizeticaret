import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing, Image, Platform, useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Logo from '../components/Logo';
import { PACKAGES } from '../constants/vehicles';
import { colors, fonts, shadows } from '../constants/theme';
import { useI18n, fmt, useDirIcons } from '../i18n';

const BG = '#FAFAFB';
const IMAGES = [
  require('../assets/onboarding/slide1.jpg'),
  require('../assets/onboarding/slide2.jpg'),
  require('../assets/onboarding/slide3_blank.jpg'),
  require('../assets/onboarding/slide4_blank.jpg'),
  require('../assets/onboarding/slide5_blank.jpg'),
];
// Kırpılmış görsellerin piksel yükseklikleri (genişlik hepsinde 720)
const IMG_H = [808, 912, 945, 722, 705];

type Art = {
  notifTitle: string; notifTime: string; notifBody: string; perMonth: string;
  planWalking: string; planMoto: string; planVip: string; invest: string;
};

/** Görsel içindeki yazıların yerleri (720 px genişlik koordinatları). Yazılar seçili dile çevrilir. */
function ArtText({ x, y, w, h, scale, size, color = '#111827', bold, align = 'left', children }: {
  x: number; y: number; w: number; h: number; scale: number; size: number; color?: string;
  bold?: boolean; align?: 'left' | 'right'; children: React.ReactNode;
}) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x * scale, top: y * scale, width: w * scale, height: h * scale, justifyContent: 'center' }}>
      <Text
        numberOfLines={2}
        style={{
          fontFamily: bold ? fonts.bold : fonts.regular, fontSize: size * scale, lineHeight: size * 1.18 * scale,
          color, textAlign: align,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

const longest = (txt: string) => txt.split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? txt;
const fit = (txt: string, base: number, maxChars: number) => base * Math.min(1, maxChars / Math.max(txt.length, 1));

function SlideArt({ index, scale, art }: { index: number; scale: number; art: Art }) {
  if (index === 2) {
    return (
      <>
        <ArtText scale={scale} x={312} y={170} w={250} h={50} size={fit(art.notifTitle, 30, 20)} bold>{art.notifTitle}</ArtText>
        <ArtText scale={scale} x={560} y={170} w={98} h={50} size={26} align="right">{art.notifTime}</ArtText>
        <ArtText scale={scale} x={316} y={228} w={350} h={50} size={fit(art.notifBody, 26, 27)} color="#1F2937">{art.notifBody}</ArtText>
      </>
    );
  }
  if (index === 3) {
    const rows = [
      { name: art.planWalking, price: PACKAGES.light.price, x: 272, y: 98, w: 250 },
      { name: art.planMoto, price: PACKAGES.standard.price, x: 286, y: 284, w: 235 },
      { name: art.planVip, price: PACKAGES.vip.price, x: 268, y: 462, w: 205 },
    ];
    return (
      <>
        {rows.map((r) => (
          <React.Fragment key={r.x}>
            <ArtText scale={scale} x={r.x} y={r.y} w={r.w} h={48} size={fit(r.name, 31, 13)} bold>{r.name}</ArtText>
            <ArtText scale={scale} x={r.x} y={r.y + 50} w={r.w} h={48} size={fit(art.perMonth, 28, 10)}>
              <Text style={{ fontFamily: fonts.bold, fontSize: fit(art.perMonth, 33, 10) * scale }}>{`$${r.price} `}</Text>
              {art.perMonth}
            </ArtText>
          </React.Fragment>
        ))}
      </>
    );
  }
  if (index === 4) {
    return (
      <ArtText scale={scale} x={322} y={476} w={235} h={110} size={fit(longest(art.invest), 32, 11)} color="#FFFFFF" bold>
        {art.invest}
      </ArtText>
    );
  }
  return null;
}
const ND = Platform.OS !== 'web';
export const ONBOARDING_KEY = 'onboardingSeen';

/** Açılış: logo animasyonla belirir → yukarı kayar → tanıtım ekranları sırayla gelir → Başla → karşılama. */
export default function Onboarding() {
  const { t, isRTL } = useI18n();
  const { Fwd, Back } = useDirIcons();
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const slides = t.onboarding.slides as { title: string; text: string }[];
  const last = slides.length - 1;

  const [index, setIndex] = useState(0);
  const busy = useRef(false);
  const dirRef = useRef(1);

  // Logo (giriş animasyonu)
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.55)).current;
  const logoShift = useRef(new Animated.Value(0)).current; // 0 = ekran ortası, 1 = üstte
  // İçerik
  const illo = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const body = useRef(new Animated.Value(0)).current;
  const chrome = useRef(new Animated.Value(0)).current; // dots + butonlar + atla
  const dots = useRef(slides.map((_, i) => new Animated.Value(i === 0 ? 1 : 0))).current;
  const press = useRef(new Animated.Value(1)).current;

  const logoW = Math.min(240, W * 0.62);
  const logoH = logoW * 0.34;
  const topY = insets.top + 18;
  const centerY = H / 2 - logoH / 2 - topY;

  const enter = (d: number) => {
    dirRef.current = d;
    illo.setValue(0); title.setValue(0); body.setValue(0);
    Animated.parallel([
      Animated.timing(illo, { toValue: 1, duration: 300, useNativeDriver: ND }),
      Animated.timing(title, { toValue: 1, duration: 480, delay: 140, easing: Easing.out(Easing.cubic), useNativeDriver: ND }),
      Animated.timing(body, { toValue: 1, duration: 480, delay: 260, easing: Easing.out(Easing.cubic), useNativeDriver: ND }),
    ]).start(() => { busy.current = false; });
  };

  useEffect(() => {
    // 1) logo belirir (hafif yaylanma)
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 650, useNativeDriver: ND }),
        Animated.spring(logoScale, { toValue: 1.25, friction: 5, tension: 70, useNativeDriver: ND }),
      ]),
      Animated.delay(550),
      // 2) logo yukarı kayar ve küçülür
      Animated.parallel([
        Animated.timing(logoShift, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: ND }),
        Animated.timing(logoScale, { toValue: 0.9, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: ND }),
      ]),
    ]).start(() => {
      // 3) ilk tanıtım ekranı + butonlar
      busy.current = true;
      Animated.timing(chrome, { toValue: 1, duration: 450, useNativeDriver: ND }).start();
      enter(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => {});
    router.replace('/welcome');
  };

  const go = (d: 1 | -1) => {
    if (busy.current) return;
    const next = index + d;
    if (next < 0) return;
    if (next > last) { finish(); return; }
    busy.current = true;
    // çıkış
    Animated.parallel([
      Animated.timing(illo, { toValue: 0, duration: 140, useNativeDriver: ND }),
      Animated.timing(title, { toValue: 0, duration: 140, useNativeDriver: ND }),
      Animated.timing(body, { toValue: 0, duration: 140, useNativeDriver: ND }),
    ]).start(() => {
      setIndex(next);
      dots.forEach((v, i) => Animated.timing(v, { toValue: i === next ? 1 : 0, duration: 260, useNativeDriver: false }).start());
      enter(d);
    });
  };

  const bump = () =>
    Animated.sequence([
      Animated.timing(press, { toValue: 0.88, duration: 70, useNativeDriver: ND }),
      Animated.spring(press, { toValue: 1, friction: 4, useNativeDriver: ND }),
    ]).start();

  const sign = (isRTL ? -1 : 1) * dirRef.current;
  // Logo + yazılar + alt butonlar için yer bırakıp kalan yüksekliği görsele ver (kısa ekranlarda çakışmasın)
  const illoH = Math.max(140, Math.min(400, H - (topY + logoH + 24) - 150 - 190 - insets.bottom));
  const maxW = Math.min(W - 24, 460);
  const artW = Math.min(maxW, (illoH * 720) / IMG_H[index]);
  const artH = (artW * IMG_H[index]) / 720;
  const s = slides[index];
  const isLast = index === last;
  const prices = {
    p1: `$${PACKAGES.light.price}`,
    p2: `$${PACKAGES.standard.price}`,
    p3: `$${PACKAGES.vip.price}`,
  };

  return (
    <View style={styles.container}>
      {/* Logo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.logo,
          {
            top: topY,
            opacity: logoOpacity,
            transform: [
              { translateY: logoShift.interpolate({ inputRange: [0, 1], outputRange: [centerY, 0] }) },
              { scale: logoScale },
            ],
          },
        ]}
      >
        <Logo width={logoW} height={logoH} />
      </Animated.View>

      {/* Atla */}
      <Animated.View style={[styles.skip, { top: insets.top + 14, opacity: chrome }, isRTL ? { left: 20 } : { right: 20 }]}>
        {!isLast && (
          <Pressable onPress={finish} hitSlop={12}>
            <Text style={styles.skipText}>{t.onboarding.skip}</Text>
          </Pressable>
        )}
      </Animated.View>

      {/* İçerik */}
      <View style={[styles.content, { paddingTop: topY + logoH + 24 }]}>
        <Animated.View
          style={{
            height: illoH,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: illo,
          }}
        >
          <View style={{ width: artW, height: artH }}>
            <Image source={IMAGES[index]} style={{ width: artW, height: artH }} resizeMode="contain" />
            <SlideArt index={index} scale={artW / 720} art={t.onboarding.art as Art} />
          </View>
        </Animated.View>

        <Animated.Text
          style={[
            styles.title,
            {
              opacity: title,
              transform: [{ translateY: title.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }],
            },
          ]}
        >
          {s.title}
        </Animated.Text>
        <Animated.Text
          style={[
            styles.text,
            {
              opacity: body,
              transform: [{ translateY: body.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }],
            },
          ]}
        >
          {index === 3 ? fmt(s.text, prices) : s.text}
        </Animated.Text>
      </View>

      {/* Alt kısım: noktalar + butonlar */}
      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + 22, opacity: chrome }]}>
        <View style={styles.dots}>
          {dots.map((v, i) => (
            <Animated.View
              key={i}
              style={[
                styles.dot,
                {
                  width: v.interpolate({ inputRange: [0, 1], outputRange: [9, 24] }),
                  backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: ['#D9DDE3', colors.primary] }),
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.row}>
          <View style={{ width: 58 }}>
            {index > 0 && (
              <Pressable style={styles.backBtn} onPress={() => go(-1)} accessibilityRole="button">
                <Back size={22} color={colors.navy} />
              </Pressable>
            )}
          </View>
          <Animated.View style={{ transform: [{ scale: press }] }}>
            <Pressable
              style={[styles.nextBtn, isLast && styles.startBtn]}
              onPressIn={bump}
              onPress={() => go(1)}
              accessibilityRole="button"
            >
              {isLast && <Text style={styles.startText}>{t.onboarding.start}</Text>}
              <Fwd size={26} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, overflow: 'hidden' },
  logo: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 5 },
  skip: { position: 'absolute', zIndex: 6 },
  skipText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textMuted },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 24 },
  title: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 33, color: colors.navy, textAlign: 'center', marginTop: 8 },
  text: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 24, color: colors.text, textAlign: 'center', marginTop: 12, maxWidth: 440 },
  footer: { paddingHorizontal: 24, gap: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 9, borderRadius: 5 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 58, height: 58, borderRadius: 29, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  nextBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, ...shadows.glow },
  startBtn: { width: undefined, minWidth: 190, paddingHorizontal: 30 },
  startText: { fontFamily: fonts.bold, fontSize: 19, color: '#FFFFFF' },
});
