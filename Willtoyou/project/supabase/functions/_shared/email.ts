// E-posta gönderimi (SMTP). Gerekli Supabase sırları:
//   SMTP_HOST, SMTP_PORT (465), SMTP_USER, SMTP_PASS, EMAIL_FROM
// Kimlik doğrulama (Supabase Auth) e-postaları ayrıdır: onların SMTP ayarı Supabase panelinde Auth > E-postalar bölümündedir.
import type { Mail } from './templates.ts';

export function emailConfigured(): boolean {
  return Boolean(Deno.env.get('EMAIL_FROM') && Deno.env.get('SMTP_HOST') && Deno.env.get('SMTP_USER') && Deno.env.get('SMTP_PASS'));
}

export async function sendEmail(to: string, mail: Mail): Promise<{ ok: boolean; error?: string }> {
  if (!emailConfigured()) return { ok: false, error: 'email_not_configured' };
  try {
    const { default: nodemailer } = await import('npm:nodemailer@6.9.16');
    const port = Number(Deno.env.get('SMTP_PORT') || 465);
    const transport = nodemailer.createTransport({
      host: Deno.env.get('SMTP_HOST'),
      port,
      secure: port === 465,
      auth: { user: Deno.env.get('SMTP_USER'), pass: Deno.env.get('SMTP_PASS') }
    });
    await transport.sendMail({ from: Deno.env.get('EMAIL_FROM'), to, subject: mail.subject, html: mail.html, text: mail.text });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: `smtp: ${(e as Error).message}`.slice(0, 300) };
  }
}
