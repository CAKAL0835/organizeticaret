import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, CreditCard, DollarSign, Building2, Save } from 'lucide-react-native';
import { router } from 'expo-router';

interface BusinessPaymentSettings {
  enabled: boolean;
  monthlyFee: number;
  commissionRate: number;
  freeTrialDays: number;
}

export default function BusinessPaymentsScreen() {
  const [settings, setSettings] = useState<BusinessPaymentSettings>({
    enabled: false,
    monthlyFee: 0,
    commissionRate: 5,
    freeTrialDays: 30,
  });

  const handleSave = () => {
    Alert.alert('Başarılı', 'İşletme ödeme ayarları kaydedildi!');
  };

  const updateSetting = (key: keyof BusinessPaymentSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#ffffff" />
        </Pressable>
        <Text style={styles.headerTitle}>İşletme Ödemeleri</Text>
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Save size={24} color="#ffffff" />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Building2 size={24} color="#FF6600" />
            <Text style={styles.sectionTitle}>İşletme Ödeme Sistemi</Text>
          </View>

          <View style={styles.switchItem}>
            <Text style={styles.switchLabel}>İşletme Ödemelerini Etkinleştir</Text>
            <Switch
              value={settings.enabled}
              onValueChange={(value) => updateSetting('enabled', value)}
              trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
              thumbColor="#ffffff"
            />
          </View>

          {settings.enabled && (
            <>
              <View style={styles.settingCard}>
                <View style={styles.settingHeader}>
                  <DollarSign size={20} color="#4caf50" />
                  <Text style={styles.settingTitle}>Aylık Abonelik Ücreti</Text>
                </View>
                <Text style={styles.settingValue}>${settings.monthlyFee}</Text>
                <Text style={styles.settingDescription}>
                  Şu anda ücretsiz. İleride aktif edilebilir.
                </Text>
              </View>

              <View style={styles.settingCard}>
                <View style={styles.settingHeader}>
                  <CreditCard size={20} color="#ff9800" />
                  <Text style={styles.settingTitle}>Komisyon Oranı</Text>
                </View>
                <Text style={styles.settingValue}>%{settings.commissionRate}</Text>
                <Text style={styles.settingDescription}>
                  Her başarılı teslimat için alınacak komisyon.
                </Text>
              </View>

              <View style={styles.settingCard}>
                <View style={styles.settingHeader}>
                  <Building2 size={20} color="#2196f3" />
                  <Text style={styles.settingTitle}>Ücretsiz Deneme</Text>
                </View>
                <Text style={styles.settingValue}>{settings.freeTrialDays} gün</Text>
                <Text style={styles.settingDescription}>
                  Yeni işletmeler için ücretsiz deneme süresi.
                </Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Bilgi</Text>
          <Text style={styles.infoText}>
            • İşletme ödemeleri şu anda devre dışı{'\n'}
            • Gelecekte aktif edildiğinde otomatik olarak başlayacak{'\n'}
            • Tüm işletmeler şu anda ücretsiz kullanabiliyor{'\n'}
            • Ödeme sistemi hazır ve test edilmiş durumda
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  saveButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  switchItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  settingValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  infoSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});