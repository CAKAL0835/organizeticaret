import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageCircle } from 'lucide-react-native';
import { colors, spacing } from '@/constants/theme';
import { ScreenHeader, goBack } from '@/components/ui';

// Mesajlar (referans 23). Uygulama içi mesajlaşma altyapısı henüz yok; ekran bunu açıkça belirtir.
export default function MessagesScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Mesajlar" onBack={() => goBack('/(tabs)/profile')} />
      <View style={styles.body}>
        <View style={styles.circle}>
          <MessageCircle size={40} color={colors.navy} />
        </View>
        <Text style={styles.title}>Henüz mesajın yok</Text>
        <Text style={styles.text}>Satıcılar ve destek ekibiyle yazışmalar burada görünecek. Mesajlaşma yakında eklenecek.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  body: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  circle: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 21, textAlign: 'center', fontFamily: 'Inter-Regular' },
});
