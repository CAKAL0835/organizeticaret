import React, { useEffect, useState } from 'react';
import { Alert as NativeAlert, AlertButton, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { describeError } from '@/lib/errors';

// react-native-web'de Alert.alert hiçbir şey göstermez. Bu modül aynı API'yi sunar:
// native'de sistem uyarısını, web'de uygulama içi pencereyi (AlertHost) kullanır.

interface Request {
  title: string;
  message?: string;
  buttons: AlertButton[];
}

const queue: Request[] = [];
const subscribers = new Set<() => void>();

function notify() {
  subscribers.forEach((fn) => fn());
}

export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    if (Platform.OS !== 'web') {
      NativeAlert.alert(title, message, buttons);
      return;
    }
    if (subscribers.size === 0) {
      // Host henüz bağlanmadıysa tarayıcının kendi penceresine düş
      if (typeof window !== 'undefined') window.alert(message ? `${title}\n\n${message}` : title);
      return;
    }
    queue.push({ title, message, buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'Tamam' }] });
    notify();
  },
};

let lastShown = { text: '', at: 0 };

// Yakalanmamış hataları da kullanıcıya teknik ayrıntısıyla gösterir.
function reportUnhandled(error: unknown) {
  const text = describeError(error);
  const now = Date.now();
  if (text === lastShown.text && now - lastShown.at < 5000) return;
  if (/ResizeObserver/i.test(text)) return;
  lastShown = { text, at: now };
  Alert.alert('Beklenmeyen hata', text);
}

let installed = false;
function installGlobalErrorHandlers() {
  if (installed) return;
  installed = true;

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.addEventListener('error', (ev) => reportUnhandled(ev.error ?? ev.message));
    window.addEventListener('unhandledrejection', (ev) => reportUnhandled(ev.reason));
    return;
  }

  const errorUtils = (globalThis as { ErrorUtils?: { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (h: (e: unknown, fatal?: boolean) => void) => void } }).ErrorUtils;
  if (errorUtils) {
    const previous = errorUtils.getGlobalHandler();
    errorUtils.setGlobalHandler((error, isFatal) => {
      reportUnhandled(error);
      previous(error, isFatal);
    });
  }

  try {
    const hermes = (globalThis as { HermesInternal?: { enablePromiseRejectionTracker?: (o: object) => void } }).HermesInternal;
    hermes?.enablePromiseRejectionTracker?.({
      allRejections: true,
      onUnhandled: (_id: number, error: unknown) => reportUnhandled(error),
    });
  } catch {
    // İzleyici yoksa yalnızca global hata yakalayıcı çalışır
  }
}

export function AlertHost() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const fn = () => rerender((n) => n + 1);
    subscribers.add(fn);
    installGlobalErrorHandlers();
    fn();
    return () => {
      subscribers.delete(fn);
    };
  }, []);

  const current = queue[0];
  if (!current) return null;

  const close = (button?: AlertButton) => {
    queue.shift();
    rerender((n) => n + 1);
    button?.onPress?.();
  };

  const stacked = current.buttons.length > 2;

  return (
    <Modal transparent visible animationType="fade" onRequestClose={() => close(current.buttons.find((b) => b.style === 'cancel'))}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{current.title}</Text>
          {!!current.message && (
            <Text style={styles.message} selectable>
              {current.message}
            </Text>
          )}
          <View style={[styles.buttons, stacked && styles.buttonsStacked]}>
            {current.buttons.map((b, i) => (
              <TouchableOpacity key={i} style={[styles.button, stacked && styles.buttonStacked]} onPress={() => close(b)} activeOpacity={0.8}>
                <Text
                  style={[
                    styles.buttonText,
                    b.style === 'cancel' && styles.buttonCancel,
                    b.style === 'destructive' && styles.buttonDestructive,
                  ]}>
                  {b.text ?? 'Tamam'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(3,25,53,0.6)', justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, width: '100%', maxWidth: 420, gap: spacing.md },
  title: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  message: { color: colors.text, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular' },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  buttonsStacked: { flexDirection: 'column', alignItems: 'stretch' },
  button: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill },
  buttonStacked: { alignItems: 'center' },
  buttonText: { color: colors.orange, fontSize: 15, fontFamily: 'Inter-Bold' },
  buttonCancel: { color: colors.textMuted, fontFamily: 'Inter-SemiBold' },
  buttonDestructive: { color: colors.danger },
});
