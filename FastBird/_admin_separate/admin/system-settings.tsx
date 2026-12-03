import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Save, DollarSign, Clock, Globe, Shield } from 'lucide-react-native';
import { router } from 'expo-router';

const courierTypes = [
  { id: 'walking', name: 'Yaya Kurye', icon: '🚶' },
  { id: 'bicycle', name: 'Bisikletli Kurye', icon: '🚴' },
  { id: 'motorcycle', name: 'Motokurye', icon: '🏍️' },
  { id: 'car', name: 'Araçlı Kurye', icon: '🚗' },
  { id: 'van', name: 'Kamyonetli Kurye', icon: '🚐' },
  { id: 'truck', name: 'Kapalı Kasa Kamyonlu Kurye', icon: '🚛' },
  { id: 'business', name: 'İşletme', icon: '🏢' },
];

export default function AdminSystemSettingsScreen() {
  const [courierSettings, setCourierSettings] = useState(
    courierTypes.reduce((acc, type) => {
      acc[type.id] = {
        price: type.id === 'walking' ? '2' : type.id === 'business' ? '0' : '5',
        isActive: true,
      };
      return acc;
    }, {} as Record<string, { price: string; isActive: boolean }>)
  );

  const [systemSettings, setSystemSettings] = useState({
    responseTimeLimit: '20',
    blockDuration: '30',
    autoSlideInterval: '5',
    maintenanceMode: false,
    newRegistrations: true,
    pushNotifications: true,
    locationTracking: true,
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    
    // Simulate save process
    setTimeout(() => {
      setSaving(false);
      Alert.alert('Başarılı', 'Sistem ayarları kaydedildi!');
    }, 1500);
  };

  const updateCourierSetting = (courierId: string, field: 'price' | 'isActive', value: any) => {
    setCourierSettings(prev => ({
      ...prev,
      [courierId]: {
        ...prev[courierId],
        [field]: value,
      }
    }));
  };

  const updateSystemSetting = (key: string, value: any) => {
    setSystemSettings(prev => ({ ...prev, [key]: value }));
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
        <Text style={styles.headerTitle}>Sistem Ayarları</Text>
        <Pressable style={styles.saveButton} onPress={handleSave} disabled={saving}>
          <Save size={24} color={saving ? "#9e9e9e" : "#ffffff"} />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Courier Pricing Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <DollarSign size={24} color="#FF6600" />
            <Text style={styles.sectionTitle}>Kurye ve İşletme Fiyatlandırma</Text>
          </View>
          
          {courierTypes.map((type) => (
            <View key={type.id} style={styles.courierSettingCard}>
              <View style={styles.courierHeader}>
                <View style={styles.courierInfo}>
                  <Text style={styles.courierIcon}>{type.icon}</Text>
                  <Text style={styles.courierName}>{type.name}</Text>
                </View>
                
                <Switch
                  value={courierSettings[type.id]?.isActive || false}
                  onValueChange={(value) => updateCourierSetting(type.id, 'isActive', value)}
                  trackColor={{ false: '#e0e0e0', true: '#4caf50' }}
                  thumbColor="#ffffff"
                />
              </View>
              
              <View style={styles.priceInputContainer}>
                <Text style={styles.priceLabel}>
                  {type.id === 'business' ? 'Aylık Ücret (USD)' : 'Aylık Ücret (USD)'}
                </Text>
                <TextInput
                  style={[
                    styles.priceInput,
                    !courierSettings[type.id]?.isActive && styles.disabledInput
                  ]}
                  value={courierSettings[type.id]?.price || '0'}
                  onChangeText={(value) => updateCourierSetting(type.id, 'price', value)}
                  keyboardType="numeric"
                  placeholder="0"
                  editable={courierSettings[type.id]?.isActive}
                />
              </View>
              
              <Text style={styles.courierDescription}>
                {type.id === 'business' 
                  ? 'İşletme hesapları için aylık abonelik ücreti'
                  : 'Bu kurye türü için aylık abonelik ücreti'
                }
              </Text>
            </View>
          ))}
        </View>

        {/* Timing Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Clock size={24} color="#FF6600" />
            <Text style={styles.sectionTitle}>Zaman Ayarları</Text>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Kurye Yanıt Süresi (saniye)</Text>
            <TextInput
              style={styles.textInput}
              value={systemSettings.responseTimeLimit}
              onChangeText={(value) => updateSystemSetting('responseTimeLimit', value)}
              keyboardType="numeric"
              placeholder="20"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Engelleme Süresi (dakika)</Text>
            <TextInput
              style={styles.textInput}
              value={systemSettings.blockDuration}
              onChangeText={(value) => updateSystemSetting('blockDuration', value)}
              keyboardType="numeric"
              placeholder="30"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Slayt Değişim Süresi (saniye)</Text>
            <TextInput
              style={styles.textInput}
              value={systemSettings.autoSlideInterval}
              onChangeText={(value) => updateSystemSetting('autoSlideInterval', value)}
              keyboardType="numeric"
              placeholder="5"
            />
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={24} color="#FF6600" />
            <Text style={styles.sectionTitle}>Uygulama Ayarları</Text>
          </View>
          
          <View style={styles.switchGroup}>
            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Bakım Modu</Text>
              <Switch
                value={systemSettings.maintenanceMode}
                onValueChange={(value) => updateSystemSetting('maintenanceMode', value)}
                trackColor={{ false: '#e0e0e0', true: '#f44336' }}
                thumbColor="#ffffff"
              />
            </View>
            
            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Yeni Kayıtlar</Text>
              <Switch
                value={systemSettings.newRegistrations}
                onValueChange={(value) => updateSystemSetting('newRegistrations', value)}
                trackColor={{ false: '#e0e0e0', true: '#4caf50' }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Push Bildirimleri</Text>
              <Switch
                value={systemSettings.pushNotifications}
                onValueChange={(value) => updateSystemSetting('pushNotifications', value)}
                trackColor={{ false: '#e0e0e0', true: '#2196f3' }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Konum Takibi</Text>
              <Switch
                value={systemSettings.locationTracking}
                onValueChange={(value) => updateSystemSetting('locationTracking', value)}
                trackColor={{ false: '#e0e0e0', true: '#ff9800' }}
                thumbColor="#ffffff"
              />
            </View>
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={24} color="#FF6600" />
            <Text style={styles.sectionTitle}>Güvenlik</Text>
          </View>
          
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Güvenlik Bilgileri</Text>
            <Text style={styles.infoText}>
              • Tüm kullanıcı verileri şifrelenir{'\n'}
              • Ödeme bilgileri PCI DSS standartlarında saklanır{'\n'}
              • Konum verileri sadece aktif talepler sırasında işlenir{'\n'}
              • Admin erişimleri loglanır
            </Text>
          </View>
        </View>

        {/* Current Values Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mevcut Fiyat Ayarları</Text>
          
          <View style={styles.summaryGrid}>
            {courierTypes.map((type) => (
              <View key={type.id} style={styles.summaryItem}>
                <Text style={styles.summaryIcon}>{type.icon}</Text>
                <Text style={styles.summaryLabel}>{type.name}</Text>
                <Text style={[
                  styles.summaryValue,
                  !courierSettings[type.id]?.isActive && styles.inactiveValue
                ]}>
                  {courierSettings[type.id]?.isActive 
                    ? `$${courierSettings[type.id]?.price || '0'}`
                    : 'Pasif'
                  }
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Save Button */}
        <Pressable
          style={styles.bottomSaveButton}
          onPress={handleSave}
          disabled={saving}
        >
          <LinearGradient
            colors={['#4caf50', '#66bb6a']}
            style={styles.bottomSaveGradient}
          >
            <Save size={24} color="#ffffff" />
            <Text style={styles.bottomSaveText}>
              {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
            </Text>
          </LinearGradient>
        </Pressable>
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
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  courierSettingCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  courierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  courierInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  courierIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  courierName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  priceInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#ffffff',
    width: 80,
    textAlign: 'center',
  },
  disabledInput: {
    backgroundColor: '#f5f5f5',
    color: '#9e9e9e',
  },
  courierDescription: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#ffffff',
  },
  switchGroup: {
    gap: 16,
  },
  switchItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  infoCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  summaryItem: {
    width: '48%',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  summaryIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6600',
  },
  inactiveValue: {
    color: '#9e9e9e',
  },
  bottomSaveButton: {
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bottomSaveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 18,
  },
  bottomSaveText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});