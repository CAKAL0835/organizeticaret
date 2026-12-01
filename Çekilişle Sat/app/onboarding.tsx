import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, useWindowDimensions, ViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { Brand } from '@/components/brand';
import { LanguageButton } from '@/components/language-picker';

const ONBOARDING_KEY = 'onboarding_done_v1';

// Metin ve görseller ekran görüntülerindeki onboarding ekranlarından alındı.
const SLIDES = [
  {
    key: '1',
    title: 'Hayallerine bir bilet kadar yakınsın!',
    text: 'Telefon, araba, motosiklet, ev ve daha fazlası artık senin için çok daha ulaşılabilir.',
    image: require('@/assets/images/ref/onb-1-illustration.png'),
  },
  {
    key: '2',
    title: 'Ürününü listele, kolayca sat!',
    text: 'Satış eklediğin ürünü sisteme yükle, biletlerini satışa çıkar, kazananı belirle.',
    image: require('@/assets/images/ref/onb-2-illustration.png'),
  },
  {
    key: '3',
    title: 'Biletini al, çekilişe katıl!',
    text: 'Uygulama üzerinden biletlerini satın al, çekiliş günü sen de kazanma şansını yakala.',
    image: require('@/assets/images/ref/onb-3-illustration.png'),
  },
];

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const last = index === SLIDES.length - 1;

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const finish = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, '1');
    } catch {
      // Kaydedilemezse bir sonraki açılışta yine gösterilir
    }
    router.replace('/auth');
  };

  const next = () => {
    if (last) finish();
    else listRef.current?.scrollToIndex({ index: index + 1 });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.langRow}>
        <LanguageButton />
      </View>
      <View style={styles.topRow}>
        <Brand size={60} />
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
            <Image source={item.image} style={styles.illustration} resizeMode="contain" />
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
        <TouchableOpacity style={styles.nextButton} onPress={next} activeOpacity={0.85} accessibilityLabel={last ? 'Başla' : 'İleri'}>
          <ArrowRight size={26} color={colors.white} />
        </TouchableOpacity>
        {!last && (
          <TouchableOpacity onPress={finish} hitSlop={12} style={styles.skipWrap}>
            <Text style={styles.skip}>Atla</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  langRow: { alignItems: 'flex-end', paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  topRow: { alignItems: 'center', paddingTop: spacing.lg, paddingBottom: spacing.md },
  slide: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    flex: 1,
  },
  title: { color: colors.navy, fontSize: 24, lineHeight: 31, fontFamily: 'Inter-Bold', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22, fontFamily: 'Inter-Regular', textAlign: 'center' },
  illustration: { width: '100%', height: 330, marginTop: spacing.md },
  footer: { alignItems: 'center', paddingBottom: spacing.xl, gap: spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotOn: { width: 24, backgroundColor: colors.orange },
  nextButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipWrap: { paddingVertical: spacing.xs },
  skip: { color: colors.textMuted, fontSize: 14, fontFamily: 'Inter-SemiBold' },
});
