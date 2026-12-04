import { colors } from '../../constants/theme';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useI18n, fmt } from '../../i18n';
import GoogleButton from '../../components/GoogleButton';
import ProvinceDistrictFields from '../../components/ui/ProvinceDistrictFields';
import { isDistrictOf } from '../../constants/turkeyLocations';
import Logo from '../../components/Logo';
import { authService } from '../../services/auth';

export default function RegisterScreen() {
  const router = useRouter();
  const { language = 'tr' } = useLocalSearchParams();
  const { t: all, lang } = useI18n();
  const t = all.auth;
  const r = all.register;

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    buildingNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [userType, setUserType] = useState<'business' | 'courier' | ''>('');
  const [addressType, setAddressType] = useState<'fixed' | 'variable' | ''>('');

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!userType) {
      newErrors.userType = r.userTypeRequired;
    }

    if (userType === 'business' && !addressType) {
      newErrors.addressType = r.addressTypeRequired;
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = t.fullNameRequired;
    }

    if (!formData.email.trim()) {
      newErrors.email = t.emailRequired;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = r.emailInvalid;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = t.phoneRequired;
    } else if (!/^\+?[0-9]{7,15}$/.test(formData.phone.replace(/[\s\-()]/g, ''))) {
      // Uluslararası numaralar: isteğe bağlı +, 7–15 hane
      newErrors.phone = r.phoneInvalid;
    }

    // Address validation only for courier or fixed address business
    if (userType === 'courier' || (userType === 'business' && addressType === 'fixed')) {
      if (!formData.city.trim()) {
        newErrors.city = t.cityRequired;
      }

      if (!formData.district.trim() || !isDistrictOf(formData.city, formData.district)) {
        newErrors.district = t.districtRequired;
      }

      if (!formData.neighborhood.trim()) {
        newErrors.neighborhood = t.neighborhoodRequired;
      }

      if (userType === 'business' && addressType === 'fixed') {
        if (!formData.street.trim()) {
          newErrors.street = r.streetRequired;
        }
        if (!formData.buildingNumber.trim()) {
          newErrors.buildingNumber = r.buildingRequired;
        }
      }
    }

    if (!formData.password) {
      newErrors.password = t.passwordRequired;
    } else if (formData.password.length < 6) {
      newErrors.password = r.passwordMin;
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t.passwordsDoNotMatch;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      const missingFields = Object.keys(errors);
      if (missingFields.length > 0) {
        Alert.alert(t.error, r.fillRequired);
      }
      return;
    }

    setLoading(true);

    try {
      const result = await authService.register({
        email: formData.email,
        password: formData.password,
        full_name: formData.fullName,
        phone: formData.phone,
        user_type: userType as 'business' | 'courier',
        city: formData.city || undefined,
        district: formData.district || undefined,
        neighborhood: formData.neighborhood || undefined,
        address_type: addressType || undefined,
        language: lang,
      });

      if (result.success) {
        setShowVerification(true);
        Alert.alert(
          t.success,
          r.codeSent
        );
      } else {
        // Handle specific error cases
        if (result.error === 'USER_EXISTS') {
          Alert.alert(
            t.error,
            r.userExists,
            [
              {
                text: t.login,
                onPress: () => router.push('/auth/login')
              },
              {
                text: all.common.cancel,
                style: 'cancel'
              }
            ]
          );
        } else if (result.error === 'RATE_LIMIT') {
          Alert.alert(t.error, r.rateLimit);
        } else {
          Alert.alert(t.error, result.message || result.error || t.registrationFailed);
        }
      }
    } catch (error) {
      Alert.alert(t.error, t.registrationFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      Alert.alert(t.error, r.enterCode);
      return;
    }

    setLoading(true);

    try {
      const verifyResult = await authService.verifyEmail(formData.email, verificationCode);

      if (!verifyResult.success || !verifyResult.user) {
        // Handle specific OTP error
        if (verifyResult.error === 'INVALID_OTP') {
          Alert.alert(
            t.error,
            r.codeInvalid
          );
        } else {
          Alert.alert(t.error, r.verifyFailed);
        }
        setLoading(false);
        return;
      }

      const profileResult = await authService.insertProfile(
        {
          email: formData.email,
          password: formData.password,
          full_name: formData.fullName,
          phone: formData.phone,
          user_type: userType as 'business' | 'courier',
          city: formData.city || undefined,
          district: formData.district || undefined,
          neighborhood: formData.neighborhood || undefined,
          address_type: addressType || undefined,
          street: formData.street || undefined,
          building_number: formData.buildingNumber || undefined,
        },
        verifyResult.user.id
      );

      if (profileResult.success) {
        Alert.alert(
          t.success,
          r.created,
          [
            {
              text: all.common.ok,
              onPress: () => {
                router.push('/auth/login');
              }
            }
          ]
        );
      } else {
        Alert.alert(t.error, r.profileFailed);
      }
    } catch (error) {
      Alert.alert(t.error, r.verifyError);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (showVerification) {
    return (
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Logo size="medium" color="#1e3a8a" />
        </View>
        <View style={styles.verificationContainer}>
          <Text style={styles.title}>{r.verifyTitle}</Text>
          <Text style={styles.subtitle}>
            {fmt(r.verifySubtitle, { email: formData.email })}
          </Text>

          <TextInput
            style={styles.input}
            value={verificationCode}
            onChangeText={setVerificationCode}
            placeholder={r.codePlaceholder}
            keyboardType="numeric"
            maxLength={6}
            autoFocus
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleVerification}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{r.verify}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowVerification(false)}
          >
            <Text style={styles.backButtonText}>{r.goBack}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.logoContainer}>
        <Logo size="medium" color="#1e3a8a" />
      </View>
      <View style={styles.formContainer}>
        <Text style={styles.title}>{t.register}</Text>
        <Text style={styles.subtitle}>{t.createAccount}</Text>

        {/* User Type Selection */}
        <View style={styles.userTypeSection}>
          <Text style={styles.sectionTitle}>{r.accountType}</Text>
          <View style={styles.userTypeButtons}>
            <Pressable
              style={[styles.userTypeButton, userType === 'business' && styles.userTypeButtonActive]}
              onPress={() => setUserType('business')}
            >
              <Text style={[styles.userTypeText, userType === 'business' && styles.userTypeTextActive]}>
                {r.business}
              </Text>
            </Pressable>
            <Pressable
              style={[styles.userTypeButton, userType === 'courier' && styles.userTypeButtonActive]}
              onPress={() => setUserType('courier')}
            >
              <Text style={[styles.userTypeText, userType === 'courier' && styles.userTypeTextActive]}>
                {r.courier}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Address Type Selection for Business */}
        {userType === 'business' && (
          <View style={styles.addressTypeSection}>
            <Text style={styles.sectionTitle}>{r.addressType}</Text>
            <View style={styles.addressTypeButtons}>
              <Pressable
                style={[styles.addressTypeButton, addressType === 'fixed' && styles.addressTypeButtonActive]}
                onPress={() => setAddressType('fixed')}
              >
                <Text style={[styles.addressTypeText, addressType === 'fixed' && styles.addressTypeTextActive]}>
                  {r.fixedAddress}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.addressTypeButton, addressType === 'variable' && styles.addressTypeButtonActive]}
                onPress={() => setAddressType('variable')}
              >
                <Text style={[styles.addressTypeText, addressType === 'variable' && styles.addressTypeTextActive]}>
                  {r.variableLocation}
                </Text>
              </Pressable>
            </View>
            
            {addressType === 'variable' && (
              <View style={styles.locationInfo}>
                <Text style={styles.locationInfoText}>{r.variableInfo}</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, errors.fullName && styles.inputError]}
            value={formData.fullName}
            onChangeText={(value) => updateFormData('fullName', value)}
            placeholder={t.fullName}
            placeholderTextColor="#999"
          />
          {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            placeholder={t.email}
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, errors.phone && styles.inputError]}
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            placeholder={t.phone}
            placeholderTextColor="#999"
            keyboardType="phone-pad"
          />
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
        </View>

        {/* Address Fields - Only show for fixed address or courier */}
        {(userType === 'courier' || (userType === 'business' && addressType === 'fixed')) && (
          <>
            <View style={styles.inputContainer}>
              <ProvinceDistrictFields
                city={formData.city}
                district={formData.district}
                cityError={errors.city}
                districtError={errors.district}
                onChange={({ city, district }) => {
                  setFormData((prev) => ({ ...prev, city, district }));
                  setErrors((prev) => ({ ...prev, city: '', district: '' }));
                }}
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, errors.neighborhood && styles.inputError]}
                value={formData.neighborhood}
                onChangeText={(value) => updateFormData('neighborhood', value)}
                placeholder={t.neighborhood}
                placeholderTextColor="#999"
              />
              {errors.neighborhood && <Text style={styles.errorText}>{errors.neighborhood}</Text>}
            </View>

            {userType === 'business' && addressType === 'fixed' && (
              <>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, errors.street && styles.inputError]}
                    value={formData.street}
                    onChangeText={(value) => updateFormData('street', value)}
                    placeholder={r.street}
                    placeholderTextColor="#999"
                  />
                  {errors.street && <Text style={styles.errorText}>{errors.street}</Text>}
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, errors.buildingNumber && styles.inputError]}
                    value={formData.buildingNumber}
                    onChangeText={(value) => updateFormData('buildingNumber', value)}
                    placeholder={r.building}
                    placeholderTextColor="#999"
                  />
                  {errors.buildingNumber && <Text style={styles.errorText}>{errors.buildingNumber}</Text>}
                </View>
              </>
            )}
          </>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, errors.password && styles.inputError]}
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            placeholder={t.password}
            placeholderTextColor="#999"
            secureTextEntry
          />
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, errors.confirmPassword && styles.inputError]}
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            placeholder={t.confirmPassword}
            placeholderTextColor="#999"
            secureTextEntry
          />
          {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t.save}</Text>
          )}
        </TouchableOpacity>

        <GoogleButton mode="register" />

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => router.push(`/auth/login?language=${language}`)}
        >
          <Text style={styles.linkText}>{t.alreadyHaveAccount}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  formContainer: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verificationContainer: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.card,
  },
  inputError: {
    borderColor: '#ff4444',
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  button: {
    backgroundColor: '#FF6600',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  linkText: {
    color: '#FF9150',
    fontSize: 16,
  },
  userTypeSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 10,
  },
  userTypeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  userTypeButton: {
    flex: 1,
    backgroundColor: colors.chip,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  userTypeButtonActive: {
    backgroundColor: '#FF6600',
    borderColor: '#1e3a8a',
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  userTypeTextActive: {
    color: '#fff',
  },
  addressTypeSection: {
    marginBottom: 20,
  },
  addressTypeButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  addressTypeButton: {
    flex: 1,
    backgroundColor: colors.chip,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  addressTypeButtonActive: {
    backgroundColor: '#4caf50',
    borderColor: '#4caf50',
  },
  addressTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  addressTypeTextActive: {
    color: '#fff',
  },
  locationInfo: {
    backgroundColor: colors.infoSoft,
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
  },
  locationInfoText: {
    fontSize: 12,
    color: '#8AB4F8',
    lineHeight: 16,
  },
  backButton: {
    marginTop: 15,
    padding: 10,
  },
  backButtonText: {
    color: colors.textMuted,
    fontSize: 16,
  },
});