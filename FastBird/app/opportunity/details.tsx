import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, FileText, DollarSign, TrendingUp, Calendar, Phone } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';

const opportunityData = {
  id: 1,
  title: 'FastBird Hisse Senedi Fırsatı',
  description: 'Şirketimizin büyümesine ortak olun ve gelecekte büyük kazançlar elde edin!',
  shareCount: 1000,
  sharePrice: 50,
  minInvestment: 500,
  maxInvestment: 10000,
  endDate: new Date('2025-12-31'),
  contractUrl: 'https://example.com/contract.pdf',
  rules: `• Minimum 10 hisse alınmalıdır
• Yatırım riski vardır, değer düşebilir
• Hisseler 1 yıl sonra satılabilir
• Temettü ödemeleri yıllık yapılır
• Şirket büyüdükçe hisse değeri artacaktır`,
  videos: [
    'https://example.com/video1.mp4',
    'https://example.com/video2.mp4',
  ],
};

export default function OpportunityDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [contractAccepted, setContractAccepted] = useState(false);
  const [showContract, setShowContract] = useState(false);

  const calculateShares = () => {
    const amount = parseFloat(investmentAmount) || 0;
    return Math.floor(amount / opportunityData.sharePrice);
  };

  const handleInvest = () => {
    const amount = parseFloat(investmentAmount);
    
    if (!amount || amount < opportunityData.minInvestment || amount > opportunityData.maxInvestment) {
      Alert.alert(
        'Geçersiz Tutar',
        `Yatırım tutarı ${opportunityData.minInvestment}$ - ${opportunityData.maxInvestment}$ arasında olmalıdır.`,
        [
          {
            text: 'İletişime Geç',
            onPress: () => router.push({
              pathname: '/opportunity/contact',
              params: { 
                opportunityId: id,
                requestedAmount: investmentAmount 
              }
            })
          },
          { text: 'Tamam', style: 'cancel' }
        ]
      );
      return;
    }

    if (!contractAccepted) {
      Alert.alert('Uyarı', 'Lütfen sözleşmeyi onaylayın.');
      return;
    }

    // Proceed to payment
    router.push({
      pathname: '/auth/payment',
      params: {
        type: 'investment',
        amount: amount.toString(),
        shares: calculateShares().toString(),
        opportunityId: id
      }
    });
  };

  const handleContractView = () => {
    setShowContract(true);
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
        <Text style={styles.headerTitle}>Yatırım Fırsatı</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Opportunity Info */}
        <View style={styles.infoCard}>
          <LinearGradient
            colors={['#FF6600', '#FF8A3D']}
            style={styles.infoGradient}
          >
            <TrendingUp size={32} color="#ffffff" />
            <Text style={styles.infoTitle}>{opportunityData.title}</Text>
            <Text style={styles.infoDescription}>{opportunityData.description}</Text>
          </LinearGradient>
        </View>

        {/* Investment Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Yatırım Detayları</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Toplam Hisse:</Text>
            <Text style={styles.detailValue}>{opportunityData.shareCount.toLocaleString()}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Hisse Fiyatı:</Text>
            <Text style={styles.detailValue}>${opportunityData.sharePrice}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Min. Yatırım:</Text>
            <Text style={styles.detailValue}>${opportunityData.minInvestment}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Max. Yatırım:</Text>
            <Text style={styles.detailValue}>${opportunityData.maxInvestment}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Son Tarih:</Text>
            <Text style={styles.detailValue}>
              {opportunityData.endDate.toLocaleDateString('tr-TR')}
            </Text>
          </View>
        </View>

        {/* Rules */}
        <View style={styles.rulesCard}>
          <Text style={styles.cardTitle}>Kurallar ve Şartlar</Text>
          <Text style={styles.rulesText}>{opportunityData.rules}</Text>
        </View>

        {/* Investment Form */}
        <View style={styles.investmentCard}>
          <Text style={styles.cardTitle}>Yatırım Yap</Text>
          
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

          {/* Contract */}
          <View style={styles.contractSection}>
            <Pressable style={styles.contractButton} onPress={handleContractView}>
              <FileText size={20} color="#2196f3" />
              <Text style={styles.contractButtonText}>Sözleşmeyi Oku</Text>
            </Pressable>
            
            <Pressable 
              style={styles.checkboxContainer}
              onPress={() => setContractAccepted(!contractAccepted)}
            >
              <View style={[styles.checkbox, contractAccepted && styles.checkboxChecked]}>
                {contractAccepted && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                Sözleşmeyi okudum ve kabul ediyorum
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.investButton, (!contractAccepted || !investmentAmount) && styles.investButtonDisabled]}
            onPress={handleInvest}
            disabled={!contractAccepted || !investmentAmount}
          >
            <LinearGradient
              colors={(!contractAccepted || !investmentAmount) ? ['#9e9e9e', '#757575'] : ['#4caf50', '#66bb6a']}
              style={styles.investButtonGradient}
            >
              <Text style={styles.investButtonText}>Yatırım Yap</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>

      {/* Contract Modal */}
      {showContract && (
        <View style={styles.contractModal}>
          <View style={styles.contractContent}>
            <Text style={styles.contractTitle}>Yatırım Sözleşmesi</Text>
            <ScrollView style={styles.contractText}>
              <Text style={styles.contractParagraph}>
                Bu sözleşme FastBird şirketine yapılacak yatırım ile ilgili şartları belirler.
              </Text>
              <Text style={styles.contractParagraph}>
                1. Yatırımcı, belirtilen tutarda hisse senedi satın almayı kabul eder.
              </Text>
              <Text style={styles.contractParagraph}>
                2. Hisse senetleri 1 yıl süreyle satılamaz.
              </Text>
              <Text style={styles.contractParagraph}>
                3. Temettü ödemeleri yıllık olarak yapılır.
              </Text>
              <Text style={styles.contractParagraph}>
                4. Yatırım riski vardır, değer düşebilir.
              </Text>
            </ScrollView>
            
            <View style={styles.contractButtons}>
              <Pressable 
                style={styles.contractCloseButton}
                onPress={() => setShowContract(false)}
              >
                <Text style={styles.contractCloseText}>Kapat</Text>
              </Pressable>
              <Pressable 
                style={styles.contractAcceptButton}
                onPress={() => {
                  setContractAccepted(true);
                  setShowContract(false);
                }}
              >
                <Text style={styles.contractAcceptText}>Kabul Et</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  infoCard: {
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  infoGradient: {
    padding: 24,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.9,
  },
  detailsCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  rulesCard: {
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
  rulesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  investmentCard: {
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
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  sharesInfo: {
    fontSize: 12,
    color: '#FF6600',
    marginTop: 4,
    fontWeight: '500',
  },
  contractSection: {
    marginBottom: 20,
  },
  contractButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  contractButtonText: {
    fontSize: 14,
    color: '#2196f3',
    marginLeft: 8,
    fontWeight: '500',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4caf50',
    borderColor: '#4caf50',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  investButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  investButtonDisabled: {
    opacity: 0.6,
  },
  investButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  investButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  contractModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contractContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  contractTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  contractText: {
    maxHeight: 300,
    padding: 16,
  },
  contractParagraph: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
    lineHeight: 20,
  },
  contractButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  contractCloseButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  contractCloseText: {
    fontSize: 16,
    color: '#666',
  },
  contractAcceptButton: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#4caf50',
  },
  contractAcceptText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});