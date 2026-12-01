import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import AppHeader from '../../components/ui/AppHeader';
import OpportunitiesView from '../../components/screens/OpportunitiesView';
import { colors } from '../../constants/theme';
import { useI18n } from '../../i18n';

/** Eski bağlantılar için: Fırsatlar ekranı */
export default function OpportunitiesScreen() {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={t.titles.opportunities} onBack={() => router.back()} />
      <OpportunitiesView />
    </View>
  );
}
