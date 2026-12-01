import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { colors, spacing } from '@/constants/theme';

const SIZE = 220;
const SEGMENTS = 12;

// Çekiliş çarkı: dönerken rastgele bilet numaraları akar, yavaşlayıp gerçek kazanan bilet numarasında durur.
// Sonuç sunucuda belirlenmiştir; çark yalnızca bunu gösteren bir animasyondur.
export function DrawWheel({ winningNumber, ticketCount, play, onFinished }: { winningNumber: number; ticketCount: number; play: boolean; onFinished: () => void }) {
  const spin = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<number | null>(play ? null : winningNumber);
  const done = useRef(false);

  useEffect(() => {
    if (!play) {
      setShown(winningNumber);
      return;
    }
    done.current = false;
    spin.setValue(0);
    Animated.timing(spin, { toValue: 1, duration: 7000, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();

    // Numara akışı: aralık giderek uzar (dönüş yavaşlar), sonunda kazanan numara
    let delay = 60;
    let elapsed = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      elapsed += delay;
      if (elapsed >= 6500) {
        setShown(winningNumber);
        if (!done.current) {
          done.current = true;
          onFinished();
        }
        return;
      }
      setShown(1 + Math.floor(Math.random() * Math.max(1, ticketCount)));
      delay = Math.min(delay * 1.12, 420);
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, winningNumber]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '1800deg'] });

  const slice = (i: number) => {
    const a0 = ((i * 360) / SEGMENTS - 90) * (Math.PI / 180);
    const a1 = (((i + 1) * 360) / SEGMENTS - 90) * (Math.PI / 180);
    const r = SIZE / 2 - 4;
    const c = SIZE / 2;
    const p = (a: number) => `${c + r * Math.cos(a)} ${c + r * Math.sin(a)}`;
    return `M ${c} ${c} L ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)} Z`;
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.pointer} />
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <G>
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <Path key={i} d={slice(i)} fill={i % 2 === 0 ? colors.navy : colors.orange} stroke={colors.white} strokeWidth={2} />
            ))}
          </G>
        </Svg>
      </Animated.View>
      <View style={styles.center}>
        <Text style={styles.centerLabel}>Bilet</Text>
        <Text style={styles.centerNumber} numberOfLines={1} adjustsFontSizeToFit>
          {shown === null ? '—' : `#${shown}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: spacing.md },
  pointer: {
    position: 'absolute',
    top: -12,
    zIndex: 2,
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 22,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.danger,
  },
  center: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.navy,
  },
  centerLabel: { color: colors.textMuted, fontSize: 11, fontFamily: 'Inter-SemiBold' },
  centerNumber: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold', maxWidth: 90, textAlign: 'center' },
});
