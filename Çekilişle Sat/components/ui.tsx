import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, DimensionValue } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft } from 'lucide-react-native';
import { router } from 'expo-router';
import { colors, gradients, radius, shadow, spacing } from '@/constants/theme';

// Ana aksiyon: turuncu gradyan. "secondary" beyaz zeminli, "ghost" yalnızca metin.
export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const off = disabled || loading;
  if (variant === 'primary') {
    return (
      <TouchableOpacity onPress={onPress} disabled={off} activeOpacity={0.85} style={[off && styles.off, style]}>
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primary}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={1.2}>{title}</Text>}
        </LinearGradient>
      </TouchableOpacity>
    );
  }
  const isGhost = variant === 'ghost';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={off}
      activeOpacity={0.85}
      style={[styles.secondary, isGhost && styles.ghost, off && styles.off, style]}>
      {loading ? (
        <ActivityIndicator color={colors.navy} />
      ) : (
        <Text style={[styles.secondaryText, isGhost && styles.ghostText]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={1.2}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

// Beyaz kart, yumuşak gölge.
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// Lacivert üst bant. Geri butonu gösterilebilir.
export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} hitSlop={10} style={styles.headerSide}>
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
      ) : (
        <View style={styles.headerSide} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
      <View style={[styles.headerSide, styles.headerRight]}>{right}</View>
    </View>
  );
}

export function ProgressBar({ value, max, height = 6 }: { value: number; max: number; height?: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <View style={[styles.track, { height }]}>
      <LinearGradient
        colors={gradients.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width: `${pct}%` as DimensionValue }]}
      />
    </View>
  );
}

export function Chip({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.chip, active && styles.chipActive]}>
      {icon}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

// Lacivert/turuncu rozet: durum etiketleri için.
export function Badge({ label, tone = 'orange', style }: { label: string; tone?: 'orange' | 'navy' | 'success' | 'muted'; style?: ViewStyle }) {
  const bg =
    tone === 'navy' ? colors.navy : tone === 'success' ? colors.success : tone === 'muted' ? colors.border : colors.orange;
  const fg = tone === 'muted' ? colors.navy : colors.white;
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ text, style }: { text: string; style?: TextStyle }) {
  return <Text style={[styles.empty, style]}>{text}</Text>;
}

export function goBack(fallback = '/(tabs)') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

const styles = StyleSheet.create({
  primary: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryText: { color: colors.white, fontSize: 16, fontFamily: 'Inter-Bold' },
  secondary: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  secondaryText: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-SemiBold' },
  ghost: { backgroundColor: 'transparent', borderWidth: 0 },
  ghostText: { color: colors.blue },
  off: { opacity: 0.5 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 56,
  },
  headerSide: { width: 40, justifyContent: 'center' },
  headerRight: { alignItems: 'flex-end' },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: colors.white,
    fontSize: 18,
    fontFamily: 'Inter-Bold',
  },
  track: {
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  chipTextActive: { color: colors.white },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 11, fontFamily: 'Inter-SemiBold' },
  empty: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginVertical: spacing.xl,
  },
});
