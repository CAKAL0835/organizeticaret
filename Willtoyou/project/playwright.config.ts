import { defineConfig, devices } from '@playwright/test';

// Bilgisayardaki Chrome kullanılır (tarayıcı indirmeye gerek yok). Telefon boyutunda çalışır.
export default defineConfig({
  testDir: './tests-e2e',
  timeout: 30_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    ...devices['Pixel 7'],
    channel: 'chrome'
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 120_000
  }
});
