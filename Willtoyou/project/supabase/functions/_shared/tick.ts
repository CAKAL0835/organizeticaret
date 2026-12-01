// Motorun çekirdeği: uyarılar, ölüm tespiti kararı ve teslimat gönderimi.
// Edge Function (Deno) ve testler (Node) aynı kodu kullanır; istemci ve e-posta gönderici dışarıdan verilir.
import { decide, DEFAULT_SETTINGS, settingsFor } from './logic.ts';
import type { Checks, EngineSettings, ProfileState } from './logic.ts';
import { deliveryMail, pickLang, trustedCheckMail, warningMail } from './templates.ts';
import type { Mail } from './templates.ts';

const DAY = 86_400_000;
const MAX_ATTEMPTS = 5;

interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  language: string;
  engine_status: 'active' | 'pending' | 'deceased';
  warnings_sent: number;
  last_seen_at: string;
  last_warning_at: string | null;
  pending_since: string | null;
  paused_until: string | null;
  inactivity_days: number;
  warning_count: number;
}

const d = (v: string | null) => (v ? new Date(v) : null);

export interface TickDeps {
  // deno-lint-ignore no-explicit-any
  sb: any; // supabase-js istemcisi (testte bellek içi sahte)
  now: Date;
  /** Ayar satırında app_url yoksa kullanılacak adres. */
  fallbackAppUrl?: string;
  canEmail: boolean;
  send: (to: string, mail: Mail) => Promise<{ ok: boolean; error?: string }>;
}

export async function runTick({ sb, now, fallbackAppUrl, canEmail, send }: TickDeps) {
  const summary = { warned: 0, pending: 0, deceased: 0, vouched: 0, delivered: 0, failed: 0, skipped_no_email: false, errors: [] as string[] };

  const { data: srow } = await sb.from('engine_settings').select('*').eq('id', 1).maybeSingle();
  const baseSettings: EngineSettings = {
    ...DEFAULT_SETTINGS,
    ...(srow
      ? {
          warningDays: srow.warning_days,
          decisionDays: srow.decision_days,
          minHoursAfterLastWarning: srow.min_hours_after_last_warning,
          trustedWaitDays: srow.trusted_wait_days
        }
      : {})
  };
  const appUrl = String(srow?.app_url || fallbackAppUrl || '').replace(/\/$/, '');
  summary.skipped_no_email = !canEmail;

  const event = (user_id: string, kind: string, detail: Record<string, unknown> = {}) =>
    sb.from('engine_events').insert({ user_id, kind, detail });

  // ───────── 1) Hareketsiz kullanıcıları değerlendir ─────────
  // Her kullanıcının ilk uyarısı en erken 2. günde olabilir; ayrıntılı karar kullanıcıya özel ayarla verilir.
  const cutoff = new Date(now.getTime() - 1 * DAY).toISOString();
  const { data: candidates, error: candErr } = await sb
    .from('profiles')
    .select('id, email, full_name, language, engine_status, warnings_sent, last_seen_at, last_warning_at, pending_since, paused_until, inactivity_days, warning_count')
    .in('engine_status', ['active', 'pending'])
    .or(`engine_status.eq.pending,last_seen_at.lte.${cutoff},paused_until.not.is.null`)
    .order('last_seen_at', { ascending: true })
    .limit(200);
  if (candErr) summary.errors.push(`profiles: ${candErr.message}`);

  for (const p of ((candidates ?? []) as ProfileRow[])) {
    try {
      const settings = settingsFor(baseSettings, p.inactivity_days, p.warning_count);
      const state: ProfileState = {
        engineStatus: p.engine_status,
        warningsSent: p.warnings_sent,
        lastSeenAt: new Date(p.last_seen_at),
        lastWarningAt: d(p.last_warning_at),
        pendingSince: d(p.pending_since),
        pausedUntil: d(p.paused_until)
      };

      // Teslim edilecek içeriği olmayan hesaba uyarı göndermeyiz.
      if (p.engine_status === 'active') {
        const [m, v, di] = await Promise.all([
          sb.from('messages').select('id', { count: 'exact', head: true }).eq('user_id', p.id),
          sb.from('videos').select('id', { count: 'exact', head: true }).eq('user_id', p.id),
          sb.from('diary_entries').select('id', { count: 'exact', head: true }).eq('user_id', p.id)
        ]);
        if ((m.count ?? 0) + (v.count ?? 0) + (di.count ?? 0) === 0) continue;
      }

      const { data: trusted } = await sb
        .from('contacts')
        .select('id, name, email')
        .eq('user_id', p.id)
        .eq('is_trusted', true)
        .neq('email', '');
      const { data: checkRows } = await sb.from('death_checks').select('status').eq('user_id', p.id);
      const checks: Checks = {
        trustedCount: trusted?.length ?? 0,
        alive: (checkRows ?? []).some((c) => c.status === 'alive'),
        confirmed: (checkRows ?? []).some((c) => c.status === 'confirmed')
      };

      const action = decide(state, checks, settings, now);
      const lang = pickLang(p.language);

      if (action.type === 'warn') {
        if (!canEmail) continue;
        const remaining = Math.max(1, Math.ceil(settings.decisionDays - action.daysInactive));
        const mail = warningMail(lang, {
          name: p.full_name || p.email,
          number: action.number,
          total: settings.warningDays.length,
          daysInactive: action.daysInactive,
          loginUrl: appUrl,
          remainingDays: remaining
        });
        const r = await send(p.email, mail);
        if (!r.ok) {
          summary.errors.push(`warn ${p.id}: ${r.error}`);
          continue;
        }
        await sb.from('profiles').update({ warnings_sent: action.number, last_warning_at: now.toISOString() }).eq('id', p.id);
        await event(p.id, 'warning', { number: action.number, daysInactive: action.daysInactive });
        summary.warned++;
      } else if (action.type === 'enter_pending') {
        if (!canEmail) continue;
        await sb.from('death_checks').delete().eq('user_id', p.id);
        let sent = 0;
        for (const t of trusted ?? []) {
          const { data: row, error } = await sb
            .from('death_checks')
            .insert({ user_id: p.id, contact_id: t.id, contact_name: t.name, contact_email: t.email })
            .select('token')
            .single();
          if (error || !row) {
            summary.errors.push(`check ${p.id}: ${error?.message}`);
            continue;
          }
          const mail = trustedCheckMail(lang, {
            trustedName: t.name,
            userName: p.full_name || p.email,
            aliveUrl: `${appUrl}/?check=${row.token}&action=alive`,
            confirmUrl: `${appUrl}/?check=${row.token}&action=confirm`,
            waitDays: settings.trustedWaitDays
          });
          if ((await send(t.email, mail)).ok) sent++;
        }
        if (sent === 0) {
          await sb.from('death_checks').delete().eq('user_id', p.id);
          continue; // hiçbir güvenilir kişiye ulaşılamadı; bir sonraki turda tekrar denenir
        }
        await sb.from('profiles').update({ engine_status: 'pending', pending_since: now.toISOString() }).eq('id', p.id);
        await event(p.id, 'pending', { trusted: sent });
        summary.pending++;
      } else if (action.type === 'deceased') {
        const { error } = await sb.rpc('activate_deliveries', { p_user: p.id });
        if (error) {
          summary.errors.push(`activate ${p.id}: ${error.message}`);
          continue;
        }
        await event(p.id, 'decision', { reason: action.reason });
        summary.deceased++;
      } else if (action.type === 'vouched') {
        await sb
          .from('profiles')
          .update({ engine_status: 'active', warnings_sent: 0, last_warning_at: null, pending_since: null, last_seen_at: now.toISOString() })
          .eq('id', p.id);
        await sb.from('death_checks').delete().eq('user_id', p.id);
        await event(p.id, 'vouched', {});
        summary.vouched++;
      }
    } catch (e) {
      summary.errors.push(`user ${p.id}: ${(e as Error).message}`);
    }
  }

  // ───────── 2) Zamanı gelen teslimatları gönder ─────────
  if (canEmail) {
    const { data: due } = await sb
      .from('deliveries')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_for', now.toISOString())
      .lt('attempts', MAX_ATTEMPTS)
      .order('scheduled_for', { ascending: true })
      .limit(50);

    const senders = new Map<string, { full_name: string; language: string }>();
    for (const dl of due ?? []) {
      try {
        if (!senders.has(dl.user_id)) {
          const { data: sp } = await sb.from('profiles').select('full_name, language').eq('id', dl.user_id).maybeSingle();
          senders.set(dl.user_id, { full_name: sp?.full_name ?? '', language: sp?.language ?? 'tr' });
        }
        const sender = senders.get(dl.user_id)!;

        let title = '';
        if (dl.kind === 'message') {
          title = (await sb.from('messages').select('title').eq('id', dl.item_id).maybeSingle()).data?.title ?? '';
        } else if (dl.kind === 'video') {
          title = (await sb.from('videos').select('title').eq('id', dl.item_id).maybeSingle()).data?.title ?? '';
        }

        const mail = deliveryMail(pickLang(sender.language), {
          recipientName: dl.recipient_name,
          senderName: sender.full_name || 'WillToYou',
          kind: dl.kind,
          title,
          viewUrl: `${appUrl}/?view=${dl.token}`
        });
        const r = await send(dl.to_address, mail);
        if (r.ok) {
          await sb.from('deliveries').update({ status: 'sent', sent_at: now.toISOString(), attempts: dl.attempts + 1, last_error: null }).eq('id', dl.id);
          summary.delivered++;
        } else {
          const attempts = dl.attempts + 1;
          await sb
            .from('deliveries')
            .update({ attempts, last_error: r.error, status: attempts >= MAX_ATTEMPTS ? 'failed' : 'pending' })
            .eq('id', dl.id);
          summary.failed++;
        }
      } catch (e) {
        summary.errors.push(`delivery ${dl.id}: ${(e as Error).message}`);
      }
    }
  }

  return summary;
}
