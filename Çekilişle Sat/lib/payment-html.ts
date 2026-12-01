// PayTR Direkt API: kart alanları dahil formu müşterinin cihazından DOĞRUDAN PayTR'ye göndermek için sayfa üretir.
// Kart bilgisi yalnızca bu sayfada (cihazda) ve PayTR'de bulunur; kendi sunucumuza ya da veritabanımıza gitmez.

export const PAYTR_FORM_URL = 'https://www.paytr.com/odeme';

// JSON metnindeki satır ayırıcılar (U+2028/U+2029) eski JS motorlarında string'i böler; kaçırılır.
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function buildPostHtml(action: string, fields: Record<string, string>): string {
  if (action !== PAYTR_FORM_URL) throw new Error('Beklenmeyen ödeme adresi');
  // Değerler <script> içine JSON olarak gömülür; HTML'i bozabilecek karakterler kaçırılır.
  const data = JSON.stringify(fields)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .split(LINE_SEPARATOR)
    .join('\\u2028')
    .split(PARAGRAPH_SEPARATOR)
    .join('\\u2029');
  return (
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="font-family:sans-serif;text-align:center;padding:32px;color:#052655"><p>Güvenli ödeme sayfasına yönlendiriliyorsunuz…</p>' +
    `<form id="f" method="post" action="${action}"></form>` +
    `<script>var d=${data};var f=document.getElementById("f");for(var k in d){var i=document.createElement("input");i.type="hidden";i.name=k;i.value=d[k];f.appendChild(i)}f.submit()</script>` +
    '</body></html>'
  );
}
