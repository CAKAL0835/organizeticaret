import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import AppHeader from '../../components/ui/AppHeader';
import CourierMembershipView from '../../components/screens/CourierMembershipView';
import { colors } from '../../constants/theme';
import { useI18n } from '../../i18n';

/** Eski bağlantılar için: Kurye Ol / üyelik paketleri ekranı */
export default function CourierSetupScreen() {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <AppHeader title={t.titles.courier} onBack={() => router.back()} />
      <CourierMembershipView />
    </View>
  );
}
