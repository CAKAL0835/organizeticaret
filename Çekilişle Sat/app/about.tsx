import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { ScreenHeader, goBack } from '@/components/ui';
import { useAppSettings } from '@/contexts/SettingsContext';
import Constants from 'expo-constants';
import { paragraphs } from '@/lib/settings';

// Hakkımızda (referans 25).
export default function AboutScreen() {
  const { settings } = useAppSettings();
  const custom = paragraphs(settings.page_about);
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Hakkımızda" onBack={() => goBack('/help')} />
      <View style={styles.body}>
        <View style={styles.card}>
          <Image source={require('@/assets/brand/logo.png')} style={styles.logo} resizeMode="contain" />
          {(custom ?? ['Hayallerindeki ürünlere ulaşmanın en keyifli yolu. Şeffaf çekiliş sistemiyle herkes kazanabilir.']).map((p, i) => (
            <Text key={i} style={styles.text}>
              {p}
            </Text>
          ))}
          <Text style={styles.version}>Sürüm {Constants.expoConfig?.version ?? '-'}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  body: { flex: 1, backgroundColor: colors.surface, padding: spacing.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', gap: spacing.lg, ...shadow },
  logo: { width: 160, height: 160 },
  text: { color: colors.navy, fontSize: 15, lineHeight: 23, textAlign: 'center', fontFamily: 'Inter-Regular' },
  version: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
});
