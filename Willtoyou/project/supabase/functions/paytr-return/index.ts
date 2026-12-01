// PayTR ödeme sonrası iframe'i bu adrese yönlendirir. Gerçek sonuç bildirimle gelir; uygulama durumu kendisi sorgular.
Deno.serve(
  () =>
    new Response('Ödeme işleminiz tamamlandı. Uygulamaya dönebilirsiniz. / Payment finished, you can return to the app.', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    })
);
