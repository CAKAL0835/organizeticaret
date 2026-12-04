import { colors } from '../../constants/theme';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Send, User, Mail, Phone, MessageCircle } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useI18n } from '../../i18n';
import { investmentService } from '../../services/payments';

export default function OpportunityContactScreen() {
  const { opportunityId, requestedAmount } = useLocalSearchParams<{ 
    opportunityId: string; 
    requestedAmount: string; 
  }>();
  const { t } = useI18n();
  const c = t.contact;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    requestedAmount: requestedAmount || '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      Alert.alert(t.common.error, c.fillAll);
      return;
    }

    setSending(true);
    try {
      await investmentService.send({
        roundId: String(opportunityId ?? ''),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        amount: formData.requestedAmount,
        message: formData.message,
      });
      Alert.alert(c.sentTitle, c.sentText, [{ text: t.common.ok, onPress: () => router.back() }]);
    } catch {
      Alert.alert(t.common.error, c.sendError);
    } finally {
      setSending(false);
    }
  };

  const updateFormData = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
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
        <Text style={styles.headerTitle}>{c.title}</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{c.infoTitle}</Text>
          <Text style={styles.infoText}>{c.infoText}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>{c.formTitle}</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{c.fullName}</Text>
            <View style={styles.inputContainer}>
              <User size={20} color="#FF6600" />
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => updateFormData('name', value)}
                placeholder={c.fullNamePlaceholder}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{c.email}</Text>
            <View style={styles.inputContainer}>
              <Mail size={20} color="#FF6600" />
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(value) => updateFormData('email', value)}
                placeholder="email@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{c.phone}</Text>
            <View style={styles.inputContainer}>
              <Phone size={20} color="#FF6600" />
              <TextInput
                style={styles.input}
                value={formData.phone}
                onChangeText={(value) => updateFormData('phone', value)}
                placeholder="+90 532 123 4567"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{c.amount}</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.input}
                value={formData.requestedAmount}
                onChangeText={(value) => updateFormData('requestedAmount', value)}
                placeholder="50000"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{c.message}</Text>
            <View style={styles.inputContainer}>
              <MessageCircle size={20} color="#FF6600" />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.message}
                onChangeText={(value) => updateFormData('message', value)}
                placeholder={c.messagePlaceholder}
                multiline
                numberOfLines={4}
              />
            </View>
          </View>

          <Pressable
            style={[styles.submitButton, sending && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={sending}
          >
            <LinearGradient
              colors={sending ? ['#9e9e9e', '#757575'] : ['#FF6600', '#FF6600']}
              style={styles.submitButtonGradient}
            >
              <Send size={20} color="#ffffff" />
              <Text style={styles.submitButtonText}>
                {sending ? c.sending : c.send}
              </Text>
            </LinearGradient>
          </Pressable>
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  infoCard: {
    backgroundColor: colors.primarySoft,
    margin: 16,
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: colors.card,
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.chip,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 8,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  currencySymbol: {
    fontSize: 16,
    color: '#FF6600',
    fontWeight: 'bold',
    paddingVertical: 12,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 20,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginLeft: 8,
  },
});