import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, DollarSign, Calendar, TrendingUp, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Opportunity {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  sharePrice: number;
  endDate: string;
  category: string;
  riskLevel: 'Düşük' | 'Orta' | 'Yüksek';
  expectedReturn: string;
  minInvestment: number;
}

export default function OpportunityDetails() {
  const { id } = useLocalSearchParams();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [investmentNote, setInvestmentNote] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestType, setRequestType] = useState<'payment' | 'request'>('payment');

  useEffect(() => {
    // Mock opportunity data for testing
    const mockOpportunity = {
      id: id as string,
      title: 'FastBird Hisse Senedi Fırsatı',
      description: 'Şirketimizin büyümesine ortak olun ve gelecekte büyük kazançlar elde edin!',
      targetAmount: 100000,
      currentAmount: 45000,
      sharePrice: 50,
      endDate: '2025-12-31',
      category: 'Teknoloji',
      riskLevel: 'Orta' as const,
      expectedReturn: '%15-25',
      minInvestment: 500,
    };
    setOpportunity(mockOpportunity);
  }, [id]);

  const loadOpportunityDetails = async () => {
    try {
      const stored = await AsyncStorage.getItem('opportunities');
      if (stored) {
        const opportunities = JSON.parse(stored);
        const found = opportunities.find((opp: Opportunity) => opp.id === id);
        if (found) {
          setOpportunity(found);
        }
      }
    } catch (error) {
      console.error('Fırsat detayları yüklenirken hata:', error);
    }
  };

  const calculateShares = () => {
    if (!opportunity || !investmentAmount) return '0';
    const amount = parseFloat(investmentAmount);
    const shares = Math.floor(amount / opportunity.sharePrice);
    return shares.toString();
  };

  const handleInvestmentRequest = async () => {

    try {
      const request = {
        id: Date.now().toString(),
        opportunityId: opportunity?.id,
        opportunityTitle: opportunity?.title,
        amount: parseFloat(investmentAmount),
        shares: parseInt(calculateShares()),
        note: investmentNote,
        type: requestType,
        status: 'pending',
        date: new Date().toISOString(),
        userId: 'current-user', // Bu gerçek uygulamada kullanıcı ID'si olacak
      };

      // Mevcut talepleri al
      const stored = await AsyncStorage.getItem('investmentRequests');
      const requests = stored ? JSON.parse(stored) : [];
      requests.push(request);
      
      // Talepleri kaydet
      await AsyncStorage.setItem('investmentRequests', JSON.stringify(requests));

      // Admin bildirimini kaydet
      const notifications = await AsyncStorage.getItem('adminNotifications') || '[]';
      const notificationList = JSON.parse(notifications);
      notificationList.push({
        id: Date.now().toString(),
        title: 'Yeni Hisse Alım Talebi',
        message: `${opportunity?.title} için ${request.shares} hisse alım talebi`,
        date: new Date().toISOString(),
        read: false,
        type: 'investment'
      });
      await AsyncStorage.setItem('adminNotifications', JSON.stringify(notificationList));

      Alert.alert(
        'Başarılı',
        requestType === 'payment' 
          ? 'Ödeme talebi gönderildi. Ödeme sayfasına yönlendiriliyorsunuz.'
          : 'Hisse alım talebiniz gönderildi. Admin onayı bekleniyor.',
        [
          {
            text: 'Tamam',
            onPress: () => {
              if (requestType === 'payment') {
                router.push({
                  pathname: '/auth/payment',
                  params: {
                    type: 'investment',
                    amount: investmentAmount,
                    shares: calculateShares(),
                    opportunityId: opportunity?.id
                  }
                });
              } else {
                router.back();
              }
            }
          }
        ]
      );

      setShowRequestModal(false);
      setInvestmentAmount('');
      setInvestmentNote('');
    } catch (error) {
      console.error('Talep gönderilirken hata:', error);
      Alert.alert('Hata', 'Talep gönderilirken bir hata oluştu.');
    }
  };

  if (!opportunity) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }

  const progressPercentage = (opportunity.currentAmount / opportunity.targetAmount) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fırsat Detayları</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.opportunityCard}>
          <Text style={styles.title}>{opportunity.title}</Text>
          <Text style={styles.description}>{opportunity.description}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <DollarSign size={20} color="#2196f3" />
              <Text style={styles.statLabel}>Hisse Fiyatı</Text>
              <Text style={styles.statValue}>${opportunity.sharePrice}</Text>
            </View>

            <View style={styles.statItem}>
              <TrendingUp size={20} color="#4caf50" />
              <Text style={styles.statLabel}>Beklenen Getiri</Text>
              <Text style={styles.statValue}>{opportunity.expectedReturn}</Text>
            </View>

            <View style={styles.statItem}>
              <Users size={20} color="#ff9800" />
              <Text style={styles.statLabel}>Risk Seviyesi</Text>
              <Text style={[styles.statValue, { 
                color: opportunity.riskLevel === 'Düşük' ? '#4caf50' : 
                       opportunity.riskLevel === 'Orta' ? '#ff9800' : '#f44336' 
              }]}>
                {opportunity.riskLevel}
              </Text>
            </View>

            <View style={styles.statItem}>
              <Calendar size={20} color="#9c27b0" />
              <Text style={styles.statLabel}>Bitiş Tarihi</Text>
              <Text style={styles.statValue}>
                {new Date(opportunity.endDate).toLocaleDateString('tr-TR')}
              </Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Toplanan Tutar</Text>
              <Text style={styles.progressPercentage}>{progressPercentage.toFixed(1)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${Math.min(progressPercentage, 100)}%` }]} />
            </View>
            <View style={styles.progressFooter}>
              <Text style={styles.progressText}>
                ${opportunity.currentAmount.toLocaleString()} / ${opportunity.targetAmount.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.investmentSection}>
          <Text style={styles.sectionTitle}>Yatırım Yap</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Yatırım Tutarı (USD)</Text>
            <View style={styles.inputContainer}>
              <DollarSign size={20} color="#FF6600" />
              <TextInput
                style={styles.input}
                value={investmentAmount}
                onChangeText={setInvestmentAmount}
                placeholder="500"
                keyboardType="numeric"
              />
            </View>
            
            {investmentAmount && (
              <Text style={styles.sharesInfo}>
                {calculateShares()} hisse alacaksınız
              </Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Not (Opsiyonel)</Text>
            <TextInput
              style={[styles.input, styles.noteInput]}
              value={investmentNote}
              onChangeText={setInvestmentNote}
              placeholder="Yatırım ile ilgili notlarınız..."
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.paymentButton]}
              onPress={() => {
                if (!investmentAmount || parseFloat(investmentAmount) < (opportunity?.minInvestment || 0)) {
                  Alert.alert('Hata', `Minimum yatırım tutarı $${opportunity?.minInvestment} olmalıdır.`);
                  return;
                }
                setRequestType('payment');
                setShowRequestModal(true);
              }}
            >
              <Text style={styles.buttonText}>Ödeme Yap</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.requestButton]}
              onPress={() => {
                if (!investmentAmount || parseFloat(investmentAmount) < (opportunity?.minInvestment || 0)) {
                  Alert.alert('Hata', `Minimum yatırım tutarı $${opportunity?.minInvestment} olmalıdır.`);
                  return;
                }
                setRequestType('request');
                setShowRequestModal(true);
              }}
            >
              <Text style={styles.buttonText}>Talep Gönder</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showRequestModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRequestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {requestType === 'payment' ? 'Ödeme Onayı' : 'Talep Onayı'}
            </Text>
            <Text style={styles.modalText}>
              {opportunity.title} için {calculateShares()} hisse alımı
            </Text>
            <Text style={styles.modalAmount}>
              Tutar: ${investmentAmount}
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowRequestModal(false)}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleInvestmentRequest}
              >
                <Text style={styles.confirmButtonText}>Onayla</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  opportunityCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
    textAlign: 'center',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196f3',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196f3',
  },
  progressFooter: {
    marginTop: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  investmentSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  noteInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  sharesInfo: {
    fontSize: 12,
    color: '#2196f3',
    marginTop: 4,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  paymentButton: {
    backgroundColor: '#4caf50',
  },
  requestButton: {
    backgroundColor: '#2196f3',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    margin: 20,
    minWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196f3',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  confirmButton: {
    backgroundColor: '#2196f3',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
});