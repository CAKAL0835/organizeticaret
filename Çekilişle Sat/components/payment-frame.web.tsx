import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { PAYTR_FORM_URL } from '@/lib/payment-html';
import type { FrameResult } from './payment-frame';

// Web: banka 3D Secure sayfaları iframe içinde açılmayı engelleyebildiğinden form aynı sekmede PayTR'ye gönderilir.
// Dönüşte uygulama yeniden açılır; biletler sunucu onayından sonra "Biletlerim" bölümünde görünür.
// (Asıl kullanım telefon uygulamasıdır; web yalnızca geliştirme içindir.)
export function PaymentFrame({ action, fields }: { action: string; fields: Record<string, string>; onResult: (r: FrameResult) => void }) {
  useEffect(() => {
    if (action !== PAYTR_FORM_URL) return;
    const form = document.createElement('form');
    form.method = 'post';
    form.action = action;
    form.target = '_self';
    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  }, [action, fields]);

  return React.createElement(Text, null, 'Güvenli ödeme sayfasına yönlendiriliyorsunuz…');
}
