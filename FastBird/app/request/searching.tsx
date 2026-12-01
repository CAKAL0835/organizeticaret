import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AppHeader from '../../components/ui/AppHeader';
import SearchingView from '../../components/screens/SearchingView';
import { colors } from '../../constants/theme';
import { useI18n } from '../../i18n';

export default function SearchingScreen() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={t.titles.call} onBack={() => router.replace('/(tabs)/kurye-cagir')} />
      {requestId ? <SearchingView requestId={requestId} /> : null}
    </View>
  );
}
