import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { LiveDrawView } from '@/components/live-draw-view';
import { goBack } from '@/components/ui';

// Kullanıcı uygulaması: canlı çekiliş (izleyenin kendi bilet numaralarıyla).
export default function LiveDrawScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  return <LiveDrawView id={String(id)} userId={user?.id ?? null} onBack={() => goBack('/(tabs)')} />;
}
