import React, { useState, useEffect } from 'react';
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
import { ArrowLeft, Save, Eye, EyeOff } from 'lucide-react-native';
import { router } from 'expo-router';
import { supabase } from '../../utils/supabase';

interface Campaign {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  showBanner: boolean;
  startDate: Date;
  endDate: Date;
}

const defaultCampaign: Campaign = {
  id: '1',
  title: '🎉 Özel Kampanya!',
  description: '30 Eylül 2025\'e kadar! Her 20 referans = 1 ay ücretsiz',
  isActive: true,
  showBanner: true,
  startDate: new Date(),
  endDate: new Date('2025-09-30'),
};

const defaultReferralMessage = 'Bu uygulama sana çok işine yarayacak ve işini yapıp para kazanmana destek olacak bir uygulama. Kutlama ve bayram hissi veren bir tasarımla seni karşılıyor. İncelemeni tavsiye ederim.';

export default function AdminCampaignsScreen() {
  const [campaign, setCampaign] = useState<Campaign>(defaultCampaign);
  const [referralMessage, setReferralMessage] = useState(defaultReferralMessage);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [campaignId, setCampaignId] = useState<string | null>(null);

  useEffect(() => {
    loadCampaign();
  }, []);

  const loadCampaign = async () => {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setCampaignId(data.id);
        setCampaign({
          id: data.id,
          title: data.title,
          description: data.description,
          isActive: data.is_active,
          showBanner: data.show_banner,
          startDate: new Date(data.start_date),
          endDate: new Date(data.end_date),
        });
        setReferralMessage(data.referral_message);
      }
    } catch (error) {
      console.error('Error loading campaign:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    console.log('Saving campaign...', { campaignId });

    try {
      const campaignData = {
        title: campaign.title,
        description: campaign.description,
        is_active: campaign.isActive,
        show_banner: campaign.showBanner,
        start_date: campaign.startDate.toISOString(),
        end_date: campaign.endDate.toISOString(),
        referral_message: referralMessage,
        updated_at: new Date().toISOString(),
      };

      console.log('Campaign data to save:', campaignData);

      if (campaignId) {
        console.log('Updating existing campaign with ID:', campaignId);
        const { error, data } = await supabase
          .from('campaigns')
          .update(campaignData)
          .eq('id', campaignId)
          .select();

        console.log('Update result:', { error, data });
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('campaigns')
          .insert([campaignData])
          .select()
          .single();

        if (error) throw error;
        if (data) setCampaignId(data.id);
      }

      Alert.alert('Başarılı', 'Kampanya ayarları kaydedildi!');
      await loadCampaign(); // Reload to get updated data
    } catch (error: any) {
      console.error('Error saving campaign:', error);
      const errorMessage = error?.message || 'Bilinmeyen hata';
      Alert.alert('Hata', `Kampanya kaydedilemedi: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const updateCampaign = (field: keyof Campaign, value: any) => {
    setCampaign(prev => ({ ...prev, [field]: value }));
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
        <Text style={styles.headerTitle}>Kampanya Yönetimi</Text>
        <Pressable style={styles.saveButton} onPress={handleSave} disabled={saving}>
          <Save size={24} color={saving ? "#9e9e9e" : "#ffffff"} />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Campaign Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kurye Uyarı Ayarları</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Uyarı Başlığı</Text>
            <TextInput
              style={styles.textInput}
              value={campaign.title}
              onChangeText={(value) => updateCampaign('title', value)}
              placeholder="Kuryelik Yapmak İçin Üyelik İşlemlerinizi Tamamlayınız"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Uyarı Açıklaması</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={campaign.description}
              onChangeText={(value) => updateCampaign('description', value)}
              placeholder="Kazanmaya Başlayınız, Tamamlanana kadar Kurye Talepleri Size Ulaşamayacaktır."
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.switchGroup}>
            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Uyarı Aktif</Text>
              <Switch
                value={campaign.isActive}
                onValueChange={(value) => updateCampaign('isActive', value)}
                trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={styles.switchItem}>
              <Text style={styles.switchLabel}>Uyarı Göster</Text>
              <Switch
                value={campaign.showBanner}
                onValueChange={(value) => updateCampaign('showBanner', value)}
                trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
                thumbColor="#ffffff"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Başlangıç Tarihi</Text>
            <TextInput
              style={styles.textInput}
              value={campaign.startDate.toISOString().split('T')[0]}
              onChangeText={(value) => {
                const date = new Date(value);
                if (!isNaN(date.getTime())) {
                  updateCampaign('startDate', date);
                }
              }}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bitiş Tarihi</Text>
            <TextInput
              style={styles.textInput}
              value={campaign.endDate.toISOString().split('T')[0]}
              onChangeText={(value) => {
                const date = new Date(value);
                if (!isNaN(date.getTime())) {
                  updateCampaign('endDate', date);
                }
              }}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        {/* Referral Message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Referans Mesajı</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Paylaşım Metni</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={referralMessage}
              onChangeText={setReferralMessage}
              placeholder="Referans paylaşım metni..."
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Önizleme</Text>
          
          {campaign.showBanner && campaign.isActive && (
            <View style={styles.previewBanner}>
              <LinearGradient
                colors={['#FF6600', '#FF8A3D']}
                style={styles.previewGradient}
              >
                <Text style={styles.previewTitle}>{campaign.title}</Text>
                <Text style={styles.previewDescription}>{campaign.description}</Text>
              </LinearGradient>
            </View>
          )}

          <View style={styles.previewMessage}>
            <Text style={styles.previewMessageTitle}>Referans Mesajı:</Text>
            <Text style={styles.previewMessageText}>{referralMessage}</Text>
          </View>
        </View>

        {/* Campaign Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kampanya İstatistikleri</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>892</Text>
              <Text style={styles.statLabel}>Banner Tıklaması</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>156</Text>
              <Text style={styles.statLabel}>Referans Paylaşımı</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>234</Text>
              <Text style={styles.statLabel}>Yeni Üye</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Ücretsiz Ay</Text>
            </View>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  previewBanner: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  previewGradient: {
    padding: 16,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  previewDescription: {
    fontSize: 12,
    color: '#ffffff',
  },
  previewMessage: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
  },
  previewMessageTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  previewMessageText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF6600',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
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