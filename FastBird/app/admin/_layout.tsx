import { Stack, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../../services/auth';

export default function AdminLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      // Yetki yalnızca Supabase oturumu + profiles.user_type = 'admin' ile verilir.
      // (Eski "master şifre" bayrağı artık geçerli değil; varsa temizlenir.)
      await AsyncStorage.multiRemove(['isAdminMasterLogin', 'adminAuthenticated', 'adminLoginTime']);

      const result = await authService.getCurrentUser();

      if (!result.success || !result.profile || result.profile.user_type !== 'admin') {
        router.replace('/auth/admin-login');
        return;
      }

      setIsAdmin(true);
    } catch (error) {
      console.log('Error checking admin access:', error);
      router.replace('/auth/admin-login');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6600" />
        <Text style={styles.loadingText}>Yetki kontrol ediliyor...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="users" />
      <Stack.Screen name="campaigns" />
      <Stack.Screen name="slides" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="notification-reports" />
      <Stack.Screen name="system-settings" />
      <Stack.Screen name="admin-management" />
      <Stack.Screen name="business-payments" />
      <Stack.Screen name="opportunities" />
      <Stack.Screen name="investment-requests" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
  },
});