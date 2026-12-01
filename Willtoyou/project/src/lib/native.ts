import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

interface NativeHelpers {
  listen(opts: { language: string }): Promise<{ text: string }>;
  startDictation(opts: { language: string }): Promise<void>;
  stopDictation(): Promise<void>;
  addListener(event: 'dictation', cb: (e: { text: string; final: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: 'dictationEnd', cb: (e: { error?: string }) => void): Promise<PluginListenerHandle>;
  pickContact(): Promise<{ name: string; phone: string }>;
  setSecureScreen(opts: { enabled: boolean }): Promise<void>;
  isRooted(): Promise<{ rooted: boolean }>;
}

const plugin = registerPlugin<NativeHelpers>('NativeHelpers');

/** Yalnızca telefon uygulamasında vardır (tarayıcıda yok). */
export const isNative = (): boolean => Capacitor.isNativePlatform();

const speechLocale: Record<string, string> = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', zh: 'zh-CN', ar: 'ar-SA', fr: 'fr-FR' };

/** Sistemin sesle yazma penceresini açar; söylenen metni döndürür (iptalde null). */
export async function dictate(language: string): Promise<string | null> {
  try {
    const r = await plugin.listen({ language: speechLocale[language] ?? 'en-US' });
    return r.text || null;
  } catch {
    return null;
  }
}

export interface Dictation {
  stop: () => Promise<void>;
}

/**
 * Sürekli sesle yazma: durdurulana kadar dinler (sessizlikte kapanmaz).
 * onText(metin, kesin): kesin=false anlık taslak, true cümle bitti. onEnd: dinleme bitti (hata kodu varsa verilir).
 * Başlatılamazsa (izin yok / destek yok) hata kodunu fırlatır: 'denied' | 'unavailable'.
 */
export async function startDictation(language: string, onText: (text: string, final: boolean) => void, onEnd: (error?: string) => void): Promise<Dictation> {
  const handles: PluginListenerHandle[] = [];
  const cleanup = () => handles.splice(0).forEach((h) => h.remove());
  handles.push(await plugin.addListener('dictation', (e) => onText(e.text, e.final)));
  handles.push(
    await plugin.addListener('dictationEnd', (e) => {
      cleanup();
      onEnd(e.error);
    })
  );
  try {
    await plugin.startDictation({ language: speechLocale[language] ?? 'en-US' });
  } catch (e) {
    cleanup();
    throw new Error(String((e as { message?: string }).message ?? 'unavailable'));
  }
  return { stop: () => plugin.stopDictation().catch(() => undefined) };
}

/** Telefonun rehber seçicisini açar (izin gerekmez); seçilen kişinin adı ve numarasını döndürür. */
export async function pickPhoneContact(): Promise<{ name: string; phone: string } | null> {
  try {
    return await plugin.pickContact();
  } catch {
    return null;
  }
}

/** Ekran görüntüsü / ekran kaydı korumasını açar ya da kapatır (yalnızca telefon uygulamasında). */
export async function setSecureScreen(enabled: boolean): Promise<void> {
  if (!isNative()) return;
  try {
    await plugin.setSecureScreen({ enabled });
  } catch {
    /* eklenti yoksa sessizce geç */
  }
}

/** Cihaz root'lu görünüyor mu? Yalnızca bilgilendirme içindir. */
export async function isDeviceRooted(): Promise<boolean> {
  if (!isNative()) return false;
  try {
    return (await plugin.isRooted()).rooted;
  } catch {
    return false;
  }
}
