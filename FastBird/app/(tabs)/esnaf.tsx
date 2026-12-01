import React from 'react';
import { View } from 'react-native';
import AppHeader from '../../components/ui/AppHeader';
import BusinessPanelView from '../../components/screens/BusinessPanelView';
import { colors } from '../../constants/theme';
import { useI18n } from '../../i18n';

export default function EsnafTab() {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={t.titles.business} variant="brand" />
      <BusinessPanelView />
    </View>
  );
}
