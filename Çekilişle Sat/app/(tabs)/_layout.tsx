import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs, router } from 'expo-router';
import { Home, LayoutGrid, Plus, Ticket, User } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        // Telefonda yazı boyutu büyütülse de alt çubuk etiketleri kesilmesin
        tabBarAllowFontScaling: false,
        tabBarLabelStyle: { fontSize: 10.5, fontFamily: 'Inter-SemiBold' },
        tabBarItemStyle: { paddingHorizontal: 0 },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Ana Sayfa', tabBarIcon: ({ size, color }) => <Home size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="categories"
        options={{ title: 'Kategoriler', tabBarIcon: ({ size, color }) => <LayoutGrid size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: 'Listele',
          tabBarIcon: () => (
            <View style={styles.sellWrap}>
              <LinearGradient colors={gradients.brand} style={styles.sellButton}>
                <Plus size={26} color={colors.white} />
              </LinearGradient>
            </View>
          ),
          tabBarLabel: () => null,
        }}
        listeners={{
          tabPress: (e) => {
            // Ortadaki buton bir sekme değil, ilan oluşturma akışını açar
            e.preventDefault();
            router.push('/create-lottery');
          },
        }}
      />
      <Tabs.Screen
        name="tickets"
        options={{ title: 'Biletlerim', tabBarIcon: ({ size, color }) => <Ticket size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ size, color }) => <User size={size} color={color} /> }}
      />
      {/* Menüde görünmeyen ekranlar: bildirimler ana sayfadan, ayarlar profilden açılır */}
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  sellWrap: { marginTop: -22 },
  sellButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.white,
  },
});
