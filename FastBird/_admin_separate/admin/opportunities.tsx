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
import { ArrowLeft, Save, TrendingUp, Plus, Trash2, CreditCard as Edit, FileText } from 'lucide-react-native';
import { router } from 'expo-router';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  shareCount: number;
  sharePrice: number;
  minInvestment: number;
  maxInvestment: number;
  endDate: string;
  rules: string;
  contractText: string;
  videos: string[];
  isActive: boolean;
  createdAt: Date;
}

const mockOpportunities: Opportunity[] = [
  {
    id: '1',
    title: 'FastBird Hisse Senedi Fırsatı',
    description: 'Şirketimizin büyümesine ortak olun!',
    shareCount: 1000,
    sharePrice: 50,
    minInvestment: 500,
    maxInvestment: 10000,
    endDate: '2025-12-31',
    rules: '• Minimum 10 hisse alınmalıdır\n• Yatırım riski vardır\n• 1 yıl sonra satılabilir',
    contractText: 'Bu sözleşme FastBird yatırım şartlarını belirler...',
    videos: [
      'https://example.com/video1.mp4',
      'https://example.com/video2.mp4'
    ],
    isActive: true,
    createdAt: new Date(),
  }
];

export default function AdminOpportunitiesScreen() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>(mockOpportunities);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleSaveOpportunity = () => {
    if (!editingOpportunity) return;

    if (!editingOpportunity.title || !editingOpportunity.description) {
      Alert.alert('Hata', 'Lütfen başlık ve açıklama alanlarını doldurun.');
      return;
    }

    if (editingOpportunity.id === 'new') {
      const newOpportunity = {
        ...editingOpportunity,
        id: Date.now().toString(),
        createdAt: new Date(),
      };
      setOpportunities([...opportunities, newOpportunity]);
    } else {
      setOpportunities(opportunities.map(opp => 
        opp.id === editingOpportunity.id ? editingOpportunity : opp
      ));
    }

    setEditingOpportunity(null);
    setShowForm(false);
    Alert.alert('Başarılı', 'Fırsat kaydedildi ve yayınlandı!');
  };

  const handleDeleteOpportunity = (id: string) => {
    Alert.alert(
      'Fırsatı Sil',
      'Bu fırsatı silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => setOpportunities(opportunities.filter(opp => opp.id !== id))
        }
      ]
    );
  };

  const startNewOpportunity = () => {
    setEditingOpportunity({
      id: 'new',
      title: '',
      description: '',
      shareCount: 1000,
      sharePrice: 50,
      minInvestment: 500,
      maxInvestment: 10000,
      endDate: '',
      rules: '',
      contractText: '',
      videos: ['', '', '', '', ''],
      isActive: true,
      createdAt: new Date(),
    });
    setShowForm(true);
  };

  const startEditOpportunity = (opportunity: Opportunity) => {
    setEditingOpportunity({ ...opportunity });
    setShowForm(true);
  };

  const updateOpportunity = (field: keyof Opportunity, value: any) => {
    if (!editingOpportunity) return;
    setEditingOpportunity({ ...editingOpportunity, [field]: value });
  };

  const updateVideo = (index: number, url: string) => {
    if (!editingOpportunity) return;
    const newVideos = [...editingOpportunity.videos];
    newVideos[index] = url;
    setEditingOpportunity({ ...editingOpportunity, videos: newVideos });
  };

  if (showForm && editingOpportunity) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#0D2137', '#1B3350']}
          style={styles.header}
        >
          <Pressable style={styles.backButton} onPress={() => setShowForm(false)}>
            <ArrowLeft size={24} color="#ffffff" />
          </Pressable>
          <Text style={styles.headerTitle}>
            {editingOpportunity.id === 'new' ? 'Yeni Fırsat' : 'Fırsat Düzenle'}
          </Text>
          <Pressable style={styles.saveButton} onPress={handleSaveOpportunity}>
            <Save size={24} color="#ffffff" />
          </Pressable>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Temel Bilgiler</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Başlık</Text>
              <TextInput
                style={styles.textInput}
                value={editingOpportunity.title}
                onChangeText={(value) => updateOpportunity('title', value)}
                placeholder="Fırsat başlığı"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Açıklama</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={editingOpportunity.description}
                onChangeText={(value) => updateOpportunity('description', value)}
                placeholder="Fırsat açıklaması"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Hisse Adedi</Text>
                <TextInput
                  style={styles.textInput}
                  value={editingOpportunity.shareCount.toString()}
                  onChangeText={(value) => updateOpportunity('shareCount', parseInt(value) || 0)}
                  placeholder="1000"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Hisse Fiyatı ($)</Text>
                <TextInput
                  style={styles.textInput}
                  value={editingOpportunity.sharePrice.toString()}
                  onChangeText={(value) => updateOpportunity('sharePrice', parseFloat(value) || 0)}
                  placeholder="50"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Min. Yatırım ($)</Text>
                <TextInput
                  style={styles.textInput}
                  value={editingOpportunity.minInvestment.toString()}
                  onChangeText={(value) => updateOpportunity('minInvestment', parseFloat(value) || 0)}
                  placeholder="500"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Max. Yatırım ($)</Text>
                <TextInput
                  style={styles.textInput}
                  value={editingOpportunity.maxInvestment.toString()}
                  onChangeText={(value) => updateOpportunity('maxInvestment', parseFloat(value) || 0)}
                  placeholder="10000"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Son Tarih</Text>
              <TextInput
                style={styles.textInput}
                value={editingOpportunity.endDate}
                onChangeText={(value) => updateOpportunity('endDate', value)}
                placeholder="2025-12-31"
              />
            </View>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Videolar (5 adede kadar)</Text>
            
            {editingOpportunity.videos.map((video, index) => (
              <View key={index} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Video/Resim {index + 1} URL</Text>
                <TextInput
                  style={styles.textInput}
                  value={video}
                  onChangeText={(value) => updateVideo(index, value)}
                  placeholder="https://example.com/video.mp4 veya https://example.com/image.jpg"
                />
              </View>
            ))}
          </View>

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Kurallar ve Şartlar</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Kurallar</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={editingOpportunity.rules}
                onChangeText={(value) => updateOpportunity('rules', value)}
                placeholder="• Kural 1&#10;• Kural 2&#10;• Kural 3"
                multiline
                numberOfLines={5}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Sözleşme Metni</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={editingOpportunity.contractText}
                onChangeText={(value) => updateOpportunity('contractText', value)}
                placeholder="Sözleşme detayları..."
                multiline
                numberOfLines={6}
              />
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.switchGroup}>
              <Text style={styles.switchLabel}>Fırsatı Yayınla</Text>
              <Switch
                value={editingOpportunity.isActive}
                onValueChange={(value) => updateOpportunity('isActive', value)}
                trackColor={{ false: '#e0e0e0', true: '#4caf50' }}
                thumbColor="#ffffff"
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#ffffff" />
        </Pressable>
        <Text style={styles.headerTitle}>Fırsat Yönetimi</Text>
        <Pressable style={styles.addButton} onPress={startNewOpportunity}>
          <Plus size={24} color="#ffffff" />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.opportunitiesList}>
          <Text style={styles.sectionTitle}>Mevcut Fırsatlar ({opportunities.length})</Text>
          
          {opportunities.map((opportunity) => (
            <View key={opportunity.id} style={[styles.opportunityCard, !opportunity.isActive && styles.inactiveCard]}>
              <View style={styles.opportunityHeader}>
                <View style={styles.opportunityInfo}>
                  <Text style={[styles.opportunityTitle, !opportunity.isActive && styles.inactiveText]}>
                    {opportunity.title}
                  </Text>
                  <Text style={styles.opportunityDescription}>
                    {opportunity.description}
                  </Text>
                  <View style={styles.opportunityMeta}>
                    <Text style={styles.metaText}>
                      {opportunity.shareCount} hisse × ${opportunity.sharePrice}
                    </Text>
                    <Text style={styles.metaText}>
                      ${opportunity.minInvestment} - ${opportunity.maxInvestment}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.opportunityActions}>
                  <Pressable
                    style={styles.editButton}
                    onPress={() => startEditOpportunity(opportunity)}
                  >
                    <Edit size={18} color="#FF6600" />
                  </Pressable>
                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => handleDeleteOpportunity(opportunity.id)}
                  >
                    <Trash2 size={18} color="#f44336" />
                  </Pressable>
                </View>
              </View>

              <View style={styles.opportunityFooter}>
                <Text style={styles.endDate}>
                  Son: {new Date(opportunity.endDate).toLocaleDateString('tr-TR')}
                </Text>
                <Text style={[styles.status, opportunity.isActive ? styles.activeStatus : styles.inactiveStatus]}>
                  {opportunity.isActive ? 'Yayında' : 'Pasif'}
                </Text>
              </View>
            </View>
          ))}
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
  addButton: {
    padding: 8,
  },
  saveButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  formSection: {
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
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  inputHalf: {
    flex: 1,
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  opportunitiesList: {
    margin: 16,
  },
  opportunityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inactiveCard: {
    backgroundColor: '#f5f5f5',
    opacity: 0.7,
  },
  opportunityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  opportunityInfo: {
    flex: 1,
  },
  opportunityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  inactiveText: {
    color: '#9e9e9e',
  },
  opportunityDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  opportunityMeta: {
    gap: 2,
  },
  metaText: {
    fontSize: 10,
    color: '#FF6600',
    fontWeight: '500',
  },
  opportunityActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    backgroundColor: '#fff3e0',
    borderRadius: 6,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#ffebee',
    borderRadius: 6,
  },
  opportunityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  endDate: {
    fontSize: 10,
    color: '#666',
  },
  status: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  activeStatus: {
    backgroundColor: '#4caf50',
    color: '#ffffff',
  },
  inactiveStatus: {
    backgroundColor: '#9e9e9e',
    color: '#ffffff',
  },
});