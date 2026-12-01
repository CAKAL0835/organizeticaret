// PayTR, ödeme sonrası müşteriyi buraya yönlendirir (?r=ok | ?r=fail). Uygulamadaki WebView bu adresi yakalayıp ekranı kapatır.
// Asıl sonuç burada DEĞİL, paytr-callback fonksiyonuna gelen imzalı bildirimle belirlenir; bu sayfa yalnızca düz metin döndürür.
Deno.serve((req) => {
  const result = new URL(req.url).searchParams.get('r');
  const text = result === 'ok' ? 'Ödeme sonucu alındı. Bu pencereyi kapatabilirsiniz.' : 'Ödeme tamamlanamadı. Bu pencereyi kapatabilirsiniz.';
  return new Response(text, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
});
