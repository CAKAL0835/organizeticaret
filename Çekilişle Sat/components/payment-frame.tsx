import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { buildPostHtml } from '@/lib/payment-html';

export type FrameResult = 'ok' | 'fail';

// PayTR ödeme sayfası (telefon). Form, kart bilgileriyle birlikte doğrudan PayTR'ye gönderilir; 3D Secure aynı pencerede tamamlanır.
// Sayfa başarı/hata adresine yönlendirince ekran kapatılır; asıl sonuç sunucu bildirimiyle (sipariş durumu) belirlenir.
export function PaymentFrame({
  action,
  fields,
  onResult,
}: {
  action: string;
  fields: Record<string, string>;
  onResult: (r: FrameResult) => void;
}) {
  const html = useMemo(() => buildPostHtml(action, fields), [action, fields]);
  return (
    <View style={styles.box}>
      <WebView
        source={{ html }}
        originWhitelist={['*']}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled
        onShouldStartLoadWithRequest={(req) => {
          if (req.url.includes('paytr-return?r=ok')) {
            onResult('ok');
            return false;
          }
          if (req.url.includes('paytr-return?r=fail')) {
            onResult('fail');
            return false;
          }
          return true;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, minHeight: 560, borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff' },
  web: { flex: 1 },
});
