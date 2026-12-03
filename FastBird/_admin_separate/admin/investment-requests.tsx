import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, TrendingUp, User, DollarSign, MessageCircle, Check, X } from 'lucide-react-native';
import { router } from 'expo-router';

interface InvestmentRequest {
  id: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  opportunityTitle: string;
  requestedAmount: number;
  shares: number;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

const mockRequests: InvestmentRequest[] = [
  {
    id: '1',
    userName: 'Ahmet Yılmaz',
    userEmail: 'ahmet@example.com',
    userPhone: '+90 532 123 4567',
    opportunityTitle: 'FastBird Hisse Senedi Fırsatı',
    requestedAmount: 2500,
    shares: 50,
    note: 'Uzun vadeli yatırım yapmak istiyorum. Şirketin geleceğine inanıyorum.',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    userName: 'Fatma Demir',
    userEmail: 'fatma@example.com',
    userPhone: '+90 541 987 6543',
    opportunityTitle: 'Teknoloji Yatırımı',
    requestedAmount: 5000,
    shares: 50,
    note: 'Teknoloji sektörüne yatırım yapmak istiyorum.',
    status: 'approved',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
];

export default function InvestmentRequestsScreen() {
  const [requests, setRequests] = useState<InvestmentRequest[]>(mockRequests);

  const handleRequestAction = (requestId: string, action: 'approve' | 'reject') => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    const actionText = action === 'approve' ? 'onaylamak' : 'reddetmek';
    
    Alert.alert(
      `Talebi ${actionText.charAt(0).toUpperCase() + actionText.slice(1)}`,
      `${request.userName} kullanıcısının talebini ${actionText} istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: action === 'approve' ? 'Onayla' : 'Reddet',
          style: action === 'approve' ? 'default' : 'destructive',
          onPress: () => {
            setRequests(prev => 
              prev.map(r => 
                r.id === requestId 
                  ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' }
                  : r
              )
            );
            
            Alert.alert(
              'Başarılı',
              `Talep ${action === 'approve' ? 'onaylandı' : 'reddedildi'}. Kullanıcıya bildirim gönderildi.`
            );
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#ff9800';
      case 'approved': return '#4caf50';
      case 'rejected': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Bekliyor';
      case 'approved': return 'Onaylandı';
      case 'rejected': return 'Reddedildi';
      default: return 'Bilinmiyor';
    }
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
        <Text style={styles.headerTitle}>Hisse Alım Talepleri</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.requestsList}>
          <Text style={styles.sectionTitle}>Yatırım Talepleri ({requests.length})</Text>
          
          {requests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={styles.userInfo}>
                  <User size={20} color="#FF6600" />
                  <View style={styles.userDetails}>
                    <Text style={styles.userName}>{request.userName}</Text>
                    <Text style={styles.userEmail}>{request.userEmail}</Text>
                    <Text style={styles.userPhone}>{request.userPhone}</Text>
                  </View>
                </View>
                
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(request.status)}</Text>
                </View>
              </View>

              <View style={styles.opportunityInfo}>
                <TrendingUp size={16} color="#2196f3" />
                <Text style={styles.opportunityTitle}>{request.opportunityTitle}</Text>
              </View>

              <View style={styles.investmentDetails}>
                <View style={styles.detailRow}>
                  <DollarSign size={16} color="#4caf50" />
                  <Text style={styles.detailText}>
                    ${request.requestedAmount} ({request.shares} hisse)
                  </Text>
                </View>
              </View>

              {request.note && (
                <View style={styles.noteSection}>
                  <MessageCircle size={16} color="#666" />
                  <Text style={styles.noteText}>{request.note}</Text>
                </View>
              )}

              <View style={styles.requestTime}>
                <Text style={styles.timeText}>
                  {request.createdAt.toLocaleString('tr-TR')}
                </Text>
              </View>

              {request.status === 'pending' && (
                <View style={styles.actionButtons}>
                  <Pressable
                    style={[styles.actionButton, styles.approveButton]}
                    onPress={() => handleRequestAction(request.id, 'approve')}
                  >
                    <Check size={16} color="#ffffff" />
                    <Text style={styles.actionButtonText}>Onayla</Text>
                  </Pressable>
                  
                  <Pressable
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleRequestAction(request.id, 'reject')}
                  >
                    <X size={16} color="#ffffff" />
                    <Text style={styles.actionButtonText}>Reddet</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))}
        </View>

        {requests.length === 0 && (
          <View style={styles.emptyState}>
            <TrendingUp size={64} color="#9e9e9e" />
            <Text style={styles.emptyTitle}>Henüz Talep Yok</Text>
            <Text style={styles.emptyDescription}>
              Yeni yatırım talepleri geldiğinde burada görünecek
            </Text>
          </View>
        )}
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  requestsList: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  requestCard: {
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
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  userDetails: {
    marginLeft: 8,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  userPhone: {
    fontSize: 12,
    color: '#666',
    marginTop: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  opportunityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  opportunityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2196f3',
    marginLeft: 6,
  },
  investmentDetails: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4caf50',
    marginLeft: 6,
  },
  noteSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  noteText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
    flex: 1,
    lineHeight: 16,
  },
  requestTime: {
    marginBottom: 12,
  },
  timeText: {
    fontSize: 10,
    color: '#9e9e9e',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  approveButton: {
    backgroundColor: '#4caf50',
  },
  rejectButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});