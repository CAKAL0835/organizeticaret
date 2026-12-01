import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.willtoyou.app',
  appName: 'WillToYou',
  webDir: 'dist',
  backgroundColor: '#f7f5f0',
  server: {
    androidScheme: 'https'
  },
  android: {
    // Android 15+ uygulamayı durum çubuğunun altına çizer; web içeriğini sistem çubuklarının dışına al
    adjustMarginsForEdgeToEdge: 'force'
  }
};

export default config;
