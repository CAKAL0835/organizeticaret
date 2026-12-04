import { Tabs, router } from 'expo-router';
import { Platform, View, Pressable } from 'react-native';
import { Home, Rocket, IdCard, Store, Bot } from 'lucide-react-native';
import MotorcycleIcon from '../../components/ui/MotorcycleIcon';
import { colors, fonts } from '../../constants/theme';
import { useI18n } from '../../i18n';

export default function TabLayout() {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: Platform.OS === 'ios' ? 86 : 68,
          paddingBottom: Platform.OS === 'ios' ? 26 : 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontFamily: fonts.semibold },
        tabBarAllowFontScaling: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t.tabs.home, tabBarIcon: ({ size, color }) => <Home size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="kurye-cagir"
        options={{
          title: t.tabs.call,
          tabBarIcon: ({ size, color }) => <MotorcycleIcon size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="firsatlar"
        options={{ title: t.tabs.opportunities, tabBarIcon: ({ size, color }) => <Rocket size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="kurye-ol"
        options={{ title: t.tabs.courier, tabBarIcon: ({ size, color }) => <IdCard size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="esnaf"
        options={{ title: t.tabs.business, tabBarIcon: ({ size, color }) => <Store size={size} color={color} /> }}
      />

      {/* Menüde görünmeyen ama başlıktan açılan sekmeler */}
      <Tabs.Screen name="requests" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="language" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
    {/* AI'a Sor: tüm sekmelerde yüzen düğme */}
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.ai.askButton}
      onPress={() => router.push('/ai-assistant' as any)}
      style={{
        position: 'absolute', end: 16, bottom: (Platform.OS === 'ios' ? 86 : 68) + 14, width: 54, height: 54, borderRadius: 27,
        backgroundColor: colors.navySurface, alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6,
      }}
    >
      <Bot size={26} color="#FFFFFF" />
    </Pressable>
    </View>
  );
}
