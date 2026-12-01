import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App.tsx';
import './index.css';
import { listenForGoogleCallback } from './lib/googleAuth';

// Android: Google girişinden uygulamaya dönen bağlantıyı yakala ve oturumu aç
listenForGoogleCallback();

// Register Service Worker for PWA
// Geliştirmede service worker kapalı: eski sayfayı önbellekten verip değişiklikleri gizliyordu
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
