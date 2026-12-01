import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { colors, spacing } from '@/constants/theme';
import { Button, ScreenHeader } from '@/components/ui';

// Satın alma başarılı (referans 14). Ödeme altyapısı bağlanıp bilet verildiğinde bu ekrana yönlendirilir.
export default function PurchaseSuccessScreen() {
  const { title = 'Çekiliş', multi } = useLocalSearchParams<{ title?: string; multi?: string }>();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Satın Alma Başarılı" />
      <View style={styles.body}>
        <View style={styles.circle}>
          <Check size={56} color={colors.white} />
        </View>
        <Text style={styles.title}>Biletin başarıyla alındı!</Text>
        <Text style={styles.text}>
          {multi ? 'Sepetindeki çekilişlere katıldın.\nBiletlerin hesabına eklendi.' : `${title} çekilişine katıldın.\nBiletlerin hesabına eklendi.`}
        </Text>
        <View style={styles.actions}>
          <Button title="Biletlerimi Gör" onPress={() => router.replace('/(tabs)/tickets')} />
          <Button title="Ana Sayfaya Dön" variant="secondary" onPress={() => router.replace('/(tabs)')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  body: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', padding: spacing.xl, paddingTop: 64, gap: spacing.md },
  circle: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.navy, fontSize: 24, fontFamily: 'Inter-Bold', marginTop: spacing.lg, textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', fontFamily: 'Inter-Regular' },
  actions: { alignSelf: 'stretch', gap: spacing.md, marginTop: spacing.xl },
});
