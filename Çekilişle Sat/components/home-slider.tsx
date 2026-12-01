import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Image, Linking, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Slide, fetchActiveSlides } from '@/lib/slides';
import { colors, radius, spacing, shadow } from '@/constants/theme';

const INTERVAL_MS = 5000;

// Ana sayfa slider'ı: yönetim panelinden eklenen reklam, sponsor ve çekiliş duyuruları; 5 saniyede bir kendiliğinden döner.
export function HomeSlider({ reloadKey }: { reloadKey?: unknown }) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth, 480) - spacing.lg * 2;
  const [slides, setSlides] = useState<Slide[]>([]);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const touching = useRef(false);

  useEffect(() => {
    fetchActiveSlides()
      .then(setSlides)
      .catch(() => setSlides([]));
  }, [reloadKey]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      if (touching.current) return;
      setIndex((i) => {
        const next = (i + 1) % slides.length;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slides.length]);

  const open = useCallback((link: string) => {
    if (!link) return;
    if (/^https?:\/\//i.test(link)) Linking.openURL(link).catch(() => {});
    else router.push(link as never);
  }, []);

  if (slides.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <FlatList
        ref={listRef}
        style={{ flexGrow: 0 }}
        data={slides}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={width + spacing.lg * 2}
        decelerationRate="fast"
        getItemLayout={(_, i) => ({ length: width + spacing.lg * 2, offset: (width + spacing.lg * 2) * i, index: i })}
        onScrollBeginDrag={() => (touching.current = true)}
        onScrollEndDrag={() => (touching.current = false)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (width + spacing.lg * 2)))}
        renderItem={({ item }) => (
          <View style={{ width: width + spacing.lg * 2, paddingHorizontal: spacing.lg }}>
            <TouchableOpacity activeOpacity={item.link_url ? 0.85 : 1} onPress={() => open(item.link_url)} style={[styles.card, { width }]}>
              {!!item.image_url && <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />}
              {(!!item.title || !!item.body) && (
                <View style={[styles.textBox, !item.image_url && styles.textBoxPlain]}>
                  {!!item.title && <Text style={[styles.title, !item.image_url && { color: colors.navy }]} numberOfLines={2}>{item.title}</Text>}
                  {!!item.body && <Text style={[styles.body, !item.image_url && { color: colors.textMuted }]} numberOfLines={2}>{item.body}</Text>}
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}
      />
      {slides.length > 1 && (
        <View style={styles.dots}>
          {slides.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotOn]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.lg },
  card: { height: 150, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.white, justifyContent: 'flex-end', ...shadow },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  textBox: { backgroundColor: 'rgba(3,25,53,0.62)', padding: spacing.md, gap: 2 },
  textBoxPlain: { backgroundColor: 'transparent', flex: 1, justifyContent: 'center' },
  title: { color: colors.white, fontSize: 16, fontFamily: 'Inter-Bold' },
  body: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, lineHeight: 17, fontFamily: 'Inter-Regular' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotOn: { width: 18, backgroundColor: colors.orange },
});
