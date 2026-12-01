import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.willtoyou.admin',
  appName: 'WillToYou Yönetim',
  webDir: 'dist',
  backgroundColor: '#f7f5f0',
  server: { androidScheme: 'https' },
  android: { adjustMarginsForEdgeToEdge: 'force' }
};

export default config;
