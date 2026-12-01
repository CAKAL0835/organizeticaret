import React from 'react';
import { View } from 'react-native';
import AppHeader from '../../components/ui/AppHeader';
import CourierMembershipView from '../../components/screens/CourierMembershipView';
import { colors } from '../../constants/theme';
import { useI18n } from '../../i18n';

export default function KuryeOlTab() {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={t.titles.courier} />
      <CourierMembershipView />
    </View>
  );
}
