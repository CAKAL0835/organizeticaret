import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Çıkış yapınca yalnızca oturuma ait yerel verileri siler.
 * (AsyncStorage.clear() seçili dili ve "tekrar gösterme" tercihlerini de siliyordu.)
 */
const SESSION_KEYS = [
  'isLoggedIn',
  'userType',
  'userId',
  'courierSetupComplete',
  'courierOnline',
  'lastCourierRequestTime',
  'adminAuthenticated',
  'isAdminMasterLogin',
  'adminLoginTime',
];

export async function clearLocalSession() {
  await AsyncStorage.multiRemove(SESSION_KEYS);
}
