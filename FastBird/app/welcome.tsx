import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useI18n, LANGUAGES, useDirIcons } from '../i18n';
import { Globe, ArrowRight } from 'lucide-react-native';
import Logo from '../components/Logo';
import { colors, fonts } from '../constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const { t: all, lang, setLanguage } = useI18n();
  const { Fwd, Back, Chev } = useDirIcons();
  const t = { ...all.auth, admin: all.welcome.admin };
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  const handleLanguageSelect = async (languageCode: string) => {
    await setLanguage(languageCode);
    setShowLanguageSelector(false);
  };

  const selectedLanguage = lang;
  const languages = LANGUAGES;
  const currentLanguage = languages.find((l) => l.code === lang) || languages[0];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Logo width={260} height={99} />
          </View>
          <Text style={styles.welcome}>{t.welcome}</Text>
          <Text style={styles.description}>{t.description}</Text>
        </View>

        <View style={styles.languageSection}>
          <TouchableOpacity
            style={styles.languageButton}
            onPress={() => setShowLanguageSelector(!showLanguageSelector)}
          >
            <Globe size={20} color={colors.primary} />
            <Text style={styles.languageButtonText}>
              {currentLanguage.flag} {currentLanguage.name}
            </Text>
            <Fwd size={16} color="#6B7280" />
          </TouchableOpacity>

          {showLanguageSelector && (
            <View style={styles.languageList}>
              {languages.map((language) => (
                <TouchableOpacity
                  key={language.code}
                  style={[
                    styles.languageOption,
                    selectedLanguage === language.code && styles.selectedLanguage
                  ]}
                  onPress={() => handleLanguageSelect(language.code)}
                >
                  <Text style={styles.languageFlag}>{language.flag}</Text>
                  <Text style={[
                    styles.languageName,
                    selectedLanguage === language.code && styles.selectedLanguageName
                  ]}>
                    {language.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.buttonSection}>
          <TouchableOpacity 
            style={styles.registerButton} 
            onPress={() => router.push('/auth/register')}
          >
            <Text style={styles.registerButtonText}>{t.register}</Text>
            <Fwd size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/auth/login')}
          >
            <Text style={styles.loginButtonText}>{t.login}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminButton}
            onPress={() => router.push('/auth/admin-login')}
          >
            <Text style={styles.adminButtonText}>{t.admin}</Text>
          </TouchableOpacity>

          <Text style={styles.alreadyMemberText}>{t.alreadyMember}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBird: {
    fontSize: 48,
    marginRight: 8,
  },
  logoText: {
    fontSize: 42,
    fontFamily: fonts.bold,
    color: '#FF6600',
  },
  welcome: {
    fontSize: 28,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
  },
  languageSection: {
    marginBottom: 48,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'space-between',
  },
  languageButtonText: {
    fontFamily: fonts.medium,
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  languageList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 8,
    overflow: 'hidden',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedLanguage: {
    backgroundColor: colors.primarySoft,
  },
  languageFlag: {
    fontSize: 20,
    marginRight: 12,
  },
  languageName: {
    fontSize: 16,
    color: colors.text,
  },
  selectedLanguageName: {
    color: colors.primary,
    fontFamily: fonts.semibold,
  },
  buttonSection: {
    marginTop: 48,
    gap: 16,
  },
  registerButton: {
    backgroundColor: colors.primary,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  registerButtonText: {
    fontSize: 18,
    fontFamily: fonts.semibold,
    color: '#FFFFFF',
    marginRight: 8,
  },
  loginButton: {
    backgroundColor: colors.navy,
    borderWidth: 2,
    borderColor: colors.navy,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  loginButtonText: {
    fontSize: 18,
    fontFamily: fonts.semibold,
    color: '#FFFFFF',
  },
  adminButton: {
    backgroundColor: 'transparent',
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  adminButtonText: {
    fontSize: 14,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
  alreadyMemberText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
});