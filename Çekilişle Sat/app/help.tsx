import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { HelpCircle, Compass, Mail, Shield, FileText, Info, ChevronRight } from 'lucide-react-native';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { ScreenHeader, goBack } from '@/components/ui';

const ITEMS = [
  { label: 'Sıkça Sorulan Sorular', Icon: HelpCircle, href: '/faq' },
  { label: 'Nasıl Çalışır?', Icon: Compass, href: '/info/how' },
  { label: 'İletişim', Icon: Mail, href: '/info/contact' },
  { label: 'Gizlilik Politikası', Icon: Shield, href: '/info/privacy' },
  { label: 'Kullanım Koşulları', Icon: FileText, href: '/info/terms' },
  { label: 'Hakkımızda', Icon: Info, href: '/about' },
] as const;

// Yardım & Destek (referans 24): bilgi sayfalarına giden menü.
export default function HelpScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Yardım & Destek" onBack={() => goBack('/(tabs)/profile')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.menu}>
          {ITEMS.map(({ label, Icon, href }, i) => (
            <TouchableOpacity
              key={label}
              style={[styles.row, i < ITEMS.length - 1 && styles.divider]}
              activeOpacity={0.7}
              onPress={() => router.push(href)}>
              <Icon size={20} color={colors.navy} />
              <Text style={styles.label}>{label}</Text>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, minHeight: '100%' },
  menu: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { flex: 1, color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold' },
});
