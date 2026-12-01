import { Capacitor } from '@capacitor/core';

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const VERSION = (import.meta.env.VITE_APP_VERSION as string | undefined) ?? '1.0.0';

// Oturum başına en çok 5 kayıt; kişisel veri toplanmaz (e-posta benzeri metinler ve adres sorgusu atılır)
let sent = 0;
const scrub = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-posta]').replace(/eyJ[\w-]{20,}\.[\w-]+\.[\w-]+/g, '[belirteç]');

function report(message: unknown, stack?: unknown) {
  if (!URL || !KEY || sent >= 5) return;
  sent++;
  fetch(`${URL}/functions/v1/report-error`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({
      platform: Capacitor.getPlatform(),
      version: VERSION,
      message: scrub(String(message ?? '')),
      stack: scrub(String(stack ?? '')),
      path: window.location.pathname
    })
  }).catch(() => undefined);
}

/** Beklenmeyen hataları (kişisel veri olmadan) yönetici paneline bildirir. */
export function installErrorReporting(): void {
  window.addEventListener('error', (e) => report(e.message, e.error?.stack));
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: string; stack?: string } | undefined;
    report(r?.message ?? e.reason, r?.stack);
  });
}
