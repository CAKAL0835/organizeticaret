import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import AppHeader from '../../components/ui/AppHeader';
import { useI18n, LANGUAGES } from '../../i18n';
import { colors, fonts, radius, card, type } from '../../constants/theme';

export default function LanguageScreen() {
  const { t, lang, setLanguage } = useI18n();

  return (
    <View style={styles.container}>
      <AppHeader title={t.language.title} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[type.bodySm, { marginBottom: 4 }]}>{t.language.subtitle}</Text>
        <View style={[card, { paddingVertical: 4 }]}>
          {LANGUAGES.map((l, i) => {
            const on = l.code === lang;
            return (
              <Pressable
                key={l.code}
                style={[styles.row, i < LANGUAGES.length - 1 && styles.divider, on && styles.rowOn]}
                onPress={() => setLanguage(l.code)}
              >
                <Text style={styles.flag}>{l.flag}</Text>
                <Text style={[styles.name, on && { color: colors.primaryText }]}>{l.name}</Text>
                <Text style={styles.code}>{l.code.toUpperCase()}</Text>
                {on && (
                  <View style={styles.check}>
                    <Check size={14} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  rowOn: { backgroundColor: colors.primarySoft },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  flag: { color: colors.text, fontSize: 22 },
  name: { flex: 1, fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  code: { fontFamily: fonts.bold, fontSize: 12, color: colors.textSoft },
  check: { width: 24, height: 24, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
