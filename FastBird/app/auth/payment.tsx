import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { dispatchService } from '../../services/dispatch';
import { useI18n, fmt } from '../../i18n';

export default function Payment() {
  const router = useRouter();
  const { t } = useI18n();
  const p = t.payment;
  const params = useLocalSearchParams();
  const isInvestment = params.type === 'investment';
  const isSetup = params.isSetup === 'true';
  const amount = params.amount ? parseFloat(params.amount as string) : 0;
  const shares = params.shares ? parseInt(params.shares as string) : 0;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
    return formatted.substring(0, 19); // Max 16 digits + 3 spaces
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!cardData.number || cardData.number.replace(/\s/g, '').length < 16) {
      newErrors.number = p.cardInvalid;
    }
    
    if (!cardData.expiry || cardData.expiry.length < 5) {
      newErrors.expiry = p.expiryInvalid;
    }
    
    if (!cardData.cvv || cardData.cvv.length < 3) {
      newErrors.cvv = p.cvvInvalid;
    }
    
    if (!cardData.name.trim()) {
      newErrors.name = p.nameRequired;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    if (paymentMethod === 'card' && !validateForm()) {
      Alert.alert(t.common.error, p.fixErrors);
      return;
    }
    
    if (!acceptTerms) {
      Alert.alert(t.common.warning, p.acceptTerms);
      return;
    }

    setProcessing(true);
    
    setTimeout(async () => {
      setProcessing(false);
      
      // Eğer normal kayıt ise kullanıcıyı giriş yapmış olarak işaretle
      if (!isInvestment && !isSetup) {
        try {
          await AsyncStorage.setItem('isLoggedIn', 'true');
          await AsyncStorage.setItem('paymentCompleted', 'true');
        } catch (error) {
          console.log('Error saving login state:', error);
        }
      }

      // Kurye üyeliği: araç türlerini ve üyelik süresini eşleştirme sistemine kaydet.
      // NOT: Ödeme henüz gerçek bir ödeme sağlayıcısına bağlı değil.
      if (isSetup) {
        try {
          const types = JSON.parse((params.userTypes as string) || '[]');
          await dispatchService.registerVehicles(types);
          await AsyncStorage.setItem('courierSetupComplete', 'true');
        } catch (error: any) {
          Alert.alert(t.common.error, error?.message || p.courierSaveFailed);
          return;
        }
      }

      Alert.alert(
        p.successTitle,
        isInvestment 
          ? fmt(p.successInvestment, { shares, amount })
          : isSetup 
            ? p.successCourier
            : p.successAccount,
        [
          { 
            text: t.common.ok,
            onPress: () => {
              // Kayıt sonrası otomatik giriş yap
              if (!isInvestment && !isSetup) {
                AsyncStorage.setItem('isLoggedIn', 'true');
                AsyncStorage.setItem('userType', 'user');
              }
              if (isInvestment || isSetup) {
                router.replace('/(tabs)');
              } else {
                // Normal kayıt sonrası giriş yapmış olarak ana sayfaya git
                router.replace('/(tabs)');
              }
            }
          }
        ]
      );
    }, 2000);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {isInvestment ? p.investmentTitle : p.title}
        </Text>
      </View>

      {isInvestment && (
        <View style={styles.investmentInfo}>
          <Text style={styles.investmentTitle}>{p.investmentDetails}</Text>
          <Text style={styles.investmentDetail}>{fmt(p.sharesLine, { shares, amount })}</Text>
        </View>
      )}

      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={[styles.methodButton, paymentMethod === 'card' && styles.selectedMethod]}
          onPress={() => setPaymentMethod('card')}
        >
          <Ionicons name="card" size={20} color={paymentMethod === 'card' ? '#fff' : '#666'} />
          <Text style={[styles.methodText, paymentMethod === 'card' && styles.selectedMethodText]}>
            {p.card}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.methodButton, paymentMethod === 'google' && styles.selectedMethod]}
          onPress={() => setPaymentMethod('google')}
        >
          <Ionicons name="logo-google" size={20} color={paymentMethod === 'google' ? '#fff' : '#666'} />
          <Text style={[styles.methodText, paymentMethod === 'google' && styles.selectedMethodText]}>
            Google Pay
          </Text>
        </TouchableOpacity>
      </View>

      {paymentMethod === 'card' && (
        <View style={styles.cardForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{p.cardNumber}</Text>
            <View style={[styles.inputContainer, errors.number && styles.inputError]}>
              <Ionicons name="card" size={16} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="1234 5678 9012 3456"
                value={cardData.number}
                onChangeText={(text) => setCardData({...cardData, number: formatCardNumber(text)})}
                keyboardType="numeric"
                maxLength={19}
              />
            </View>
            {errors.number && <Text style={styles.errorText}>{errors.number}</Text>}
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>{p.expiry}</Text>
              <View style={[styles.inputContainer, errors.expiry && styles.inputError]}>
                <Ionicons name="calendar" size={16} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="12/28"
                  value={cardData.expiry}
                  onChangeText={(text) => setCardData({...cardData, expiry: formatExpiry(text)})}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
              {errors.expiry && <Text style={styles.errorText}>{errors.expiry}</Text>}
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>{p.cvv}</Text>
              <View style={[styles.inputContainer, errors.cvv && styles.inputError]}>
                <Ionicons name="lock-closed" size={16} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="***"
                  value={cardData.cvv}
                  onChangeText={(text) => setCardData({...cardData, cvv: text.replace(/\D/g, '').substring(0, 4)})}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
              {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{p.cardName}</Text>
            <View style={[styles.inputContainer, errors.name && styles.inputError]}>
              <Ionicons name="person" size={16} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={p.cardNamePlaceholder}
                value={cardData.name}
                onChangeText={(text) => setCardData({...cardData, name: text})}
                autoCapitalize="words"
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.termsContainer}
        onPress={() => setAcceptTerms(!acceptTerms)}
      >
        <Ionicons 
          name={acceptTerms ? "checkbox" : "square-outline"} 
          size={20} 
          color="#FF6600" 
        />
        <Text style={styles.termsText}>{isSetup && amount ? fmt(p.terms, { amount }) : p.termsGeneric}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.payButton, processing && styles.payButtonDisabled]}
        onPress={handlePayment}
        disabled={processing}
      >
        {processing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.payButtonText}>{p.save}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>{p.back}</Text>
      </TouchableOpacity>
    </ScrollView>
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
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 15,
    color: '#333',
  },
  investmentInfo: {
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    padding: 16,
    margin: 20,
  },
  investmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4caf50',
    marginBottom: 4,
  },
  investmentDetail: {
    fontSize: 14,
    color: '#333',
  },
  paymentMethods: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  selectedMethod: {
    backgroundColor: '#FF6600',
    borderColor: '#FF6600',
  },
  methodText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  selectedMethodText: {
    color: '#fff',
  },
  cardForm: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  halfWidth: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
  },
  inputError: {
    borderColor: '#f44336',
  },
  input: {
    flex: 1,
    height: 45,
    fontSize: 16,
    color: '#333',
  },
  inputIcon: {
    marginRight: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#f44336',
    marginTop: 4,
    marginLeft: 4,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 20,
    gap: 10,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  payButton: {
    backgroundColor: '#FF6600',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    margin: 20,
    marginTop: 0,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
});