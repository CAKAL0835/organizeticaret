import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { LiveDrawView } from '@/components/live-draw-view';
import { goBack } from '@/components/ui';

// Yönetim uygulaması: canlı çekilişi kullanıcıların gördüğü ekranın aynısıyla izleme.
export default function AdminLiveDrawScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LiveDrawView id={String(id)} onBack={() => goBack('/draw-reports')} />;
}
