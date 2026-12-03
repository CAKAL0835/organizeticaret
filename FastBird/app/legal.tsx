import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import AppHeader from '../components/ui/AppHeader';
import { useI18n } from '../i18n';
import { getLegal, LegalKind } from '../constants/legal';
import { colors, fonts } from '../constants/theme';

/** Üyelik sözleşmesi / KVKK aydınlatma metni okuma ekranı (?type=contract|kvkk) */
export default function Legal() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const { lang } = useI18n();
  const doc = getLegal(type === 'kvkk' ? 'kvkk' : ('contract' as LegalKind), lang);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={doc.title} />
      <ScrollView contentContainerStyle={s.body}>
        {doc.sections.map((sec) => (
          <View key={sec.h} style={{ gap: 4 }}>
            <Text style={s.h}>{sec.h}</Text>
            <Text style={s.p}>{sec.p}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  body: { padding: 16, gap: 14, paddingBottom: 40 },
  h: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  p: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
});
