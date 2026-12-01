import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useI18n, useDirIcons } from '../../i18n';
import { Globe, ChevronDown, Bell, User, ArrowLeft } from 'lucide-react-native';
import Logo from '../Logo';
import { colors, fonts, radius } from '../../constants/theme';

/**
 * Tüm ekranlarda ortak üst başlık: logo, sayfa adı, dil, bildirimler, profil.
 * variant="brand" turuncu zeminli (kurye / esnaf / VIP ekranları).
 */
export default function AppHeader({
  title,
  variant = 'light',
  onBack,
}: {
  title: string;
  variant?: 'light' | 'brand';
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const lang = useI18n().lang.toUpperCase();
  const { Fwd, Back, Chev } = useDirIcons();
  const brand = variant === 'brand';
  const fg = brand ? '#FFFFFF' : colors.text;
  const pillBg = brand ? 'rgba(255,255,255,0.2)' : colors.cardTint2;

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: insets.top + 8, backgroundColor: brand ? colors.primary : 'rgba(248,250,252,0.97)' },
        !brand && styles.lightBorder,
      ]}
    >
      {onBack ? (
        <Pressable style={[styles.round, { backgroundColor: pillBg }]} onPress={onBack} hitSlop={8}>
          <Back size={20} color={fg} />
        </Pressable>
      ) : null}

      <View style={[styles.logoChip, brand && styles.logoChipBrand]}>
        <Logo width={86} height={30} />
      </View>

      <View style={styles.titleBox}>
        <Text style={[styles.brandLabel, { color: brand ? '#FFE3D1' : colors.primaryText }]}>FASTBIRD</Text>
        <Text style={[styles.title, { color: fg }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <Pressable style={[styles.langPill, { backgroundColor: pillBg }]} onPress={() => router.push('/(tabs)/language')}>
        <Globe size={16} color={fg} />
        {!onBack && (
          <>
            <Text style={[styles.langText, { color: fg }]}>{lang}</Text>
            <ChevronDown size={14} color={fg} />
          </>
        )}
      </Pressable>

      {!onBack && (
        <Pressable style={[styles.round, brand && { backgroundColor: pillBg }]} onPress={() => router.push('/(tabs)/requests')}>
          <Bell size={20} color={fg} />
          <View style={[styles.dot, brand && { backgroundColor: '#FFFFFF' }]} />
        </Pressable>
      )}

      <Pressable
        style={[styles.avatar, { backgroundColor: brand ? 'rgba(255,255,255,0.2)' : colors.primaryText }]}
        onPress={() => router.push('/(tabs)/profile')}
      >
        <User size={18} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  lightBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  logoChip: { borderRadius: radius.lg, paddingHorizontal: 4, paddingVertical: 2 },
  logoChipBrand: { backgroundColor: '#FFFFFF', paddingHorizontal: 6, paddingVertical: 4 },
  titleBox: { flex: 1, minWidth: 0 },
  brandLabel: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1 },
  title: { fontFamily: fonts.bold, fontSize: 15 },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 9,
    height: 34,
    borderRadius: radius.full,
  },
  langText: { fontFamily: fonts.bold, fontSize: 12 },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
