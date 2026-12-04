import { colors } from '../../constants/theme';
import { clearLocalSession } from '../../utils/session';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Alert,
  Platform, // 🔥 EKLENDİ: Web kontrolü için
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Globe, Bell, Shield, CreditCard, LogOut, ChevronRight, User, MapPin, CircleHelp as HelpCircle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
// 🔥 GÜNCELLENDİ: Supabase motorunu direkt çağırıyoruz
import { supabase } from '../../utils/supabase';
import { useI18n, LANGUAGES, fmt } from '../../i18n';
import { SUPPORT_EMAIL } from '../../constants/payments';

export default function SettingsScreen() {
  const { lang: selectedLanguage, t } = useI18n();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  // 🔥 YENİ GÜÇLENDİRİLMİŞ ÇIKIŞ FONKSİYONU
  const performLogout = async () => {
    try {
      console.log("Çıkış işlemi başlatılıyor...");
      
      // 1. Supabase sunucusundan çıkış yap
      const { error } = await supabase.auth.signOut();
      if (error) console.log("Supabase çıkış hatası:", error.message);

      // 2. Telefon/Tarayıcı hafızasını tamamen temizle
      await clearLocalSession();

      // 3. Giriş ekranına yönlendir
      router.replace('/auth/login');
    } catch (error) {
      console.log('Logout error:', error);
      // Hata olsa bile kullanıcıyı bekletme, at dışarı
      router.replace('/auth/login');
    }
  };

  const handleLogout = () => {
    // WEB İÇİN ÖZEL KONTROL (Tarayıcıda Alert çalışmazsa diye)
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(t.settings.logoutConfirm);
      if (confirmed) {
        performLogout();
      }
      return;
    }

    // MOBİL İÇİN GÜZEL KUTUCUK
    Alert.alert(
      t.settings.logout,
      t.settings.logoutConfirm,
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: t.settings.logout,
          style: 'destructive',
          onPress: performLogout, // Yukarıdaki fonksiyonu çalıştırır
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, subtitle, onPress, rightElement }: any) => (
    <Pressable style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingIcon}>
        {icon}
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {rightElement || <ChevronRight size={20} color="#9e9e9e" />}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>{t.settings.title}</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.settings.account}</Text>
          
          <SettingItem
            icon={<User size={20} color="#FF6600" />}
            title={t.settings.profileInfo}
            subtitle={t.settings.profileInfoSub}
            onPress={() => router.push('/profile/edit')}
          />
          
          <SettingItem
            icon={<CreditCard size={20} color="#FF6600" />}
            title={t.settings.payment}
            subtitle={t.settings.paymentSub}
            onPress={() => router.push('/auth/payment')}
          />
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.settings.app}</Text>
          
          <SettingItem
            icon={<Globe size={20} color="#FF6600" />}
            title={t.settings.language}
            subtitle={LANGUAGES.find(l => l.code === selectedLanguage)?.name}
            onPress={() => router.push('/(tabs)/language')}
          />
          
          <SettingItem
            icon={<Bell size={20} color="#FF6600" />}
            title={t.settings.notifications}
            subtitle={t.settings.notificationsSub}
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
                thumbColor="#ffffff"
              />
            }
          />
          
          <SettingItem
            icon={<MapPin size={20} color="#FF6600" />}
            title={t.settings.location}
            subtitle={t.settings.locationSub}
            rightElement={
              <Switch
                value={locationEnabled}
                onValueChange={setLocationEnabled}
                trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
                thumbColor="#ffffff"
              />
            }
          />
        </View>

        {/* Privacy & Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.settings.privacy}</Text>
          
          <SettingItem
            icon={<Shield size={20} color="#FF6600" />}
            title={t.settings.blocked}
            subtitle={t.settings.blockedSub}
            onPress={() => Alert.alert(t.settings.info, t.settings.blockedNone)}
          />
          
          <SettingItem
            icon={<HelpCircle size={20} color="#FF6600" />}
            title={t.settings.help}
            subtitle={t.settings.helpSub}
            onPress={() => Alert.alert(t.settings.help, fmt(t.settings.helpText, { email: SUPPORT_EMAIL }))}
          />
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#f44336" />
            <Text style={styles.logoutText}>{t.settings.logout}</Text>
          </Pressable>
        </View>

        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>FastBird v1.0.0</Text>
          <Text style={styles.appCopyright}>{fmt(t.settings.rights, { year: new Date().getFullYear() })}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2137',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  section: {
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    padding: 16,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f44336',
    marginLeft: 8,
  },
  appInfo: {
    alignItems: 'center',
    padding: 20,
  },
  appVersion: {
    fontSize: 12,
    color: colors.textMuted,
  },
  appCopyright: {
    fontSize: 10,
    color: '#9e9e9e',
    marginTop: 4,
  },
});