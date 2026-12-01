// Saatlik çalışan motor: pg_cron bu fonksiyonu x-cron-secret başlığıyla çağırır (README-engine.md).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { emailConfigured, sendEmail } from '../_shared/email.ts';
import { runTick } from '../_shared/tick.ts';

Deno.serve(async (req) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) {
    return new Response('unauthorized', { status: 401 });
  }

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false }
  });

  const summary = await runTick({
    sb,
    now: new Date(),
    fallbackAppUrl: Deno.env.get('APP_URL') ?? '',
    canEmail: emailConfigured(),
    send: sendEmail
  });

  // Nabız: motorun çalıştığını kaydeder (007 uygulanmadan önce sütun yoksa sessizce atlanır)
  await sb.from('engine_settings').update({ last_tick_at: new Date().toISOString(), last_tick_summary: summary }).eq('id', 1);

  return new Response(JSON.stringify(summary), { headers: { 'Content-Type': 'application/json' } });
});
