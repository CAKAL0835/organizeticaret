import { Alert, Platform } from 'react-native';

/**
 * React Native'in Alert.alert fonksiyonu web'de hiçbir şey göstermez; bu yüzden
 * web'de çalışan uygulamada hata/uyarı mesajları sessizce kayboluyordu.
 * Bu dosya web'de Alert.alert'i tarayıcının kendi pencerelerine bağlar.
 * (iOS/Android'de hiçbir şeye dokunmaz.)
 *
 * Davranış:
 *  - Tek düğme (ya da düğmesiz): window.alert gösterilir, düğmenin onPress'i çağrılır.
 *  - Birden çok düğme: window.confirm gösterilir. "Tamam" → ilk iptal-dışı düğmenin
 *    onPress'i, "İptal" → iptal düğmesinin onPress'i.
 */
type Btn = { text?: string; onPress?: (value?: string) => void; style?: 'default' | 'cancel' | 'destructive' };

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  (Alert as any).alert = (title?: string, message?: string, buttons?: Btn[]) => {
    const text = [title, message].filter(Boolean).join('\n\n');

    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }

    const cancel = buttons.find((b) => b.style === 'cancel');
    const action = buttons.find((b) => b.style !== 'cancel') ?? buttons[buttons.length - 1];
    if (window.confirm(text)) action.onPress?.();
    else cancel?.onPress?.();
  };
}
