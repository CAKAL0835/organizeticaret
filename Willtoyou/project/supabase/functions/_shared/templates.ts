// E-posta şablonları. Türkçe ve İngilizce hazır; diğer diller İngilizce'ye düşer.

export type Lang = 'tr' | 'en';
export const pickLang = (l: string | null | undefined): Lang => (l === 'tr' ? 'tr' : 'en');

export interface Mail {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function layout(title: string, bodyHtml: string, button?: { label: string; url: string }, extra?: string): string {
  const btn = button
    ? `<p style="margin:28px 0"><a href="${esc(button.url)}" style="background:#2f7f9a;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:600;display:inline-block">${esc(button.label)}</a></p>`
    : '';
  return `<!doctype html><html><body style="margin:0;background:#f7f5f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#292524">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
  <p style="font-size:22px;font-weight:600;color:#14305a;margin:0 0 24px">WillToYou</p>
  <div style="background:#fff;border-radius:16px;padding:32px;border:1px solid #e8e2d9">
    <h1 style="font-size:22px;margin:0 0 16px;color:#14305a">${esc(title)}</h1>
    <div style="font-size:16px;line-height:1.6">${bodyHtml}</div>
    ${btn}
    ${extra ?? ''}
  </div>
</div></body></html>`;
}

const strip = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ───────── 1) Kullanıcıya uyarı ─────────
export function warningMail(lang: Lang, p: { name: string; number: number; total: number; daysInactive: number; loginUrl: string; remainingDays: number }): Mail {
  if (lang === 'tr') {
    const subject = `WillToYou: ${p.number}/${p.total}. uyarı – hesabınıza giriş yapın`;
    const body = `<p>Merhaba ${esc(p.name)},</p>
<p>Son <strong>${p.daysInactive} gündür</strong> WillToYou hesabınıza giriş yapmadınız.</p>
<p>Giriş yapmazsanız yaklaşık <strong>${p.remainingDays} gün</strong> içinde hesabınız "ulaşılamıyor" sayılacak ve bıraktığınız mektuplar, videolar ve günlükler seçtiğiniz kişilere gönderilecektir.</p>
<p>Bu mesajı alıyorsanız ve her şey yolundaysa, hesabınıza <strong>tek bir kez giriş yapmanız yeterli</strong>; her şey otomatik olarak sıfırlanır.</p>`;
    return { subject, html: layout('Hesabınıza giriş yapın', body, { label: 'Giriş yap', url: p.loginUrl }), text: strip(body) + `\n${p.loginUrl}` };
  }
  const subject = `WillToYou: reminder ${p.number}/${p.total} – please sign in`;
  const body = `<p>Hello ${esc(p.name)},</p>
<p>You haven't signed in to your WillToYou account for <strong>${p.daysInactive} days</strong>.</p>
<p>If you don't sign in, in about <strong>${p.remainingDays} days</strong> your account will be treated as unreachable and the letters, videos and diaries you left will be delivered to the people you chose.</p>
<p>If you are reading this and all is well, <strong>signing in once is enough</strong>; everything resets automatically.</p>`;
  return { subject, html: layout('Please sign in', body, { label: 'Sign in', url: p.loginUrl }), text: strip(body) + `\n${p.loginUrl}` };
}

// ───────── 2) Güvenilir kişiye doğrulama ─────────
export function trustedCheckMail(lang: Lang, p: { trustedName: string; userName: string; aliveUrl: string; confirmUrl: string; waitDays: number }): Mail {
  if (lang === 'tr') {
    const subject = `Önemli: ${p.userName} hayatta mı?`;
    const body = `<p>Merhaba ${esc(p.trustedName)},</p>
<p><strong>${esc(p.userName)}</strong>, WillToYou'da sizi güvenilir kişisi olarak belirledi. Uzun süredir hesabına giriş yapmadı ve uyarılarımıza yanıt vermedi.</p>
<p>Sizden <strong>${p.waitDays} gün</strong> içinde yanıt bekliyoruz:</p>
<p>• ${esc(p.userName)} hayattaysa ve ulaşabiliyorsanız aşağıdaki "Hayatta" düğmesine basın. Süreç hemen durdurulur.<br>
• Maalesef vefat ettiğini biliyorsanız "Vefatı doğruluyorum" düğmesine basın.</p>
<p style="color:#78716c;font-size:14px">Yanıt gelmezse, süre sonunda ${esc(p.userName)}'in bıraktığı içerikler seçtiği kişilere gönderilir. Düğmeye bastığınızda bir onay sayfası açılır; yanlışlıkla işlem yapılmaz.</p>`;
    const buttons = `<p style="margin:24px 0"><a href="${esc(p.aliveUrl)}" style="background:#16a34a;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600;display:inline-block;margin-right:8px">Hayatta</a>
<a href="${esc(p.confirmUrl)}" style="background:#57534e;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600;display:inline-block">Vefatı doğruluyorum</a></p>`;
    return { subject, html: layout('Bir yakınınız için doğrulama', body, undefined, buttons), text: strip(body) + `\nHayatta: ${p.aliveUrl}\nVefatı doğruluyorum: ${p.confirmUrl}` };
  }
  const subject = `Important: is ${p.userName} alive?`;
  const body = `<p>Hello ${esc(p.trustedName)},</p>
<p><strong>${esc(p.userName)}</strong> named you as a trusted person on WillToYou. They haven't signed in for a long time and haven't responded to our reminders.</p>
<p>We need your answer within <strong>${p.waitDays} days</strong>:</p>
<p>• If ${esc(p.userName)} is alive and you can reach them, press "Alive" below. The process stops immediately.<br>
• If you know they have passed away, press "I confirm their passing".</p>
<p style="color:#78716c;font-size:14px">If there is no answer, at the end of the period the content ${esc(p.userName)} left will be sent to the people they chose. A confirmation page opens first, so nothing happens by accident.</p>`;
  const buttons = `<p style="margin:24px 0"><a href="${esc(p.aliveUrl)}" style="background:#16a34a;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600;display:inline-block;margin-right:8px">Alive</a>
<a href="${esc(p.confirmUrl)}" style="background:#57534e;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600;display:inline-block">I confirm their passing</a></p>`;
  return { subject, html: layout('A confirmation about someone close to you', body, undefined, buttons), text: strip(body) + `\nAlive: ${p.aliveUrl}\nConfirm: ${p.confirmUrl}` };
}

// ───────── 3) Alıcıya teslimat ─────────
export function deliveryMail(lang: Lang, p: { recipientName: string; senderName: string; kind: 'message' | 'video' | 'diary'; title: string; viewUrl: string }): Mail {
  if (lang === 'tr') {
    const what = p.kind === 'video' ? 'bir video mesaj' : p.kind === 'diary' ? 'günlüğünden bölümler' : 'bir mektup';
    const subject = `${p.senderName} sizin için ${what} bıraktı`;
    const body = `<p>Sevgili ${esc(p.recipientName)},</p>
<p><strong>${esc(p.senderName)}</strong>, sizin için ${what} bıraktı${p.title ? `: <em>“${esc(p.title)}”</em>` : ''}.</p>
<p>Bu mesaj yalnızca size özel bir bağlantıyla açılır. Lütfen bağlantıyı başkalarıyla paylaşmayın.</p>`;
    return { subject, html: layout('Sizin için bir mesaj var', body, { label: 'Mesajı aç', url: p.viewUrl }), text: strip(body) + `\n${p.viewUrl}` };
  }
  const what = p.kind === 'video' ? 'a video message' : p.kind === 'diary' ? 'pages from their diary' : 'a letter';
  const subject = `${p.senderName} left ${what} for you`;
  const body = `<p>Dear ${esc(p.recipientName)},</p>
<p><strong>${esc(p.senderName)}</strong> left ${what} for you${p.title ? `: <em>“${esc(p.title)}”</em>` : ''}.</p>
<p>This message opens only through a link made for you. Please do not share the link with others.</p>`;
  return { subject, html: layout('There is a message for you', body, { label: 'Open the message', url: p.viewUrl }), text: strip(body) + `\n${p.viewUrl}` };
}

// ───────── 4) Test e-postası (Güvenlik sayfasındaki düğme) ─────────
export function testMail(lang: Lang, p: { name: string }): Mail {
  if (lang === 'tr') {
    const body = `<p>Merhaba ${esc(p.name)},</p><p>Bu bir test e-postasıdır. Bunu okuyabiliyorsanız WillToYou'nun uyarı ve teslimat e-postaları size ulaşabiliyor demektir.</p>`;
    return { subject: 'WillToYou test e-postası', html: layout('E-posta ayarı çalışıyor', body), text: strip(body) };
  }
  const body = `<p>Hello ${esc(p.name)},</p><p>This is a test email. If you can read it, WillToYou's reminder and delivery emails can reach you.</p>`;
  return { subject: 'WillToYou test email', html: layout('Email is working', body), text: strip(body) };
}

// ───────── Yönetim girişi doğrulama kodu ─────────
export function adminCodeMail(p: { code: string }): Mail {
  const body = `<p>Yönetim paneline giriş için doğrulama kodunuz:</p>
<p style="font-size:34px;font-weight:700;letter-spacing:8px;color:#14305a;margin:20px 0">${esc(p.code)}</p>
<p>Kod <strong>10 dakika</strong> geçerlidir ve yalnızca bir kez kullanılabilir. Bu girişi siz yapmadıysanız bu e-postayı yok sayın ve yönetim şifrenizi değiştirin. Kodu kimseyle paylaşmayın.</p>`;
  return { subject: `WillToYou yönetim giriş kodu: ${p.code}`, html: layout('Yönetim giriş kodu', body), text: strip(body) };
}

// ───────── Genel form gönderimi (yöneticiye bildirim) ─────────
export function formSubmissionMail(p: { formTitle: string; answers: { label: string; value: string }[] }): Mail {
  const rows = p.answers
    .map(
      (a) =>
        `<tr><td style="padding:8px 12px 8px 0;vertical-align:top;color:#6b6358;font-size:14px;white-space:nowrap">${esc(a.label)}</td><td style="padding:8px 0;vertical-align:top;white-space:pre-wrap">${esc(a.value) || '—'}</td></tr>`
    )
    .join('');
  const body = `<p>“${esc(p.formTitle)}” formuna yeni bir yanıt geldi:</p><table style="border-collapse:collapse;width:100%">${rows}</table><p style="font-size:13px;color:#6b6358;margin-top:20px">Tüm yanıtları yönetim panelindeki Formlar sayfasında görebilirsiniz.</p>`;
  const text = p.answers.map((a) => `${a.label}: ${a.value}`).join('\n');
  return { subject: `Yeni form yanıtı: ${p.formTitle}`, html: layout('Yeni form yanıtı', body), text };
}
