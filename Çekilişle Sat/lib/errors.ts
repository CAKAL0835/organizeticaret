interface ErrorLike {
  message?: unknown;
  name?: unknown;
  code?: unknown;
  status?: unknown;
  details?: unknown;
  hint?: unknown;
  error_description?: unknown;
}

// Herhangi bir hatayı (Supabase auth/Postgres, ağ, JS) teknik ayrıntısıyla okunur metne çevirir.
export function describeError(e: unknown): string {
  if (e == null) return 'Bilinmeyen hata';
  if (typeof e === 'string') return e;
  if (typeof e !== 'object') return String(e);

  const x = e as ErrorLike;
  const message =
    typeof x.message === 'string' && x.message
      ? x.message
      : typeof x.error_description === 'string'
        ? x.error_description
        : '';

  const lines: string[] = [message || (typeof x.name === 'string' ? x.name : 'Bilinmeyen hata')];

  const meta: string[] = [];
  if (message && typeof x.name === 'string' && x.name && x.name !== 'Error') meta.push(x.name);
  if (x.code) meta.push(`kod: ${String(x.code)}`);
  if (x.status !== undefined && x.status !== null && x.status !== '') meta.push(`durum: ${String(x.status)}`);
  if (meta.length > 0) lines.push(`[${meta.join(' · ')}]`);

  if (typeof x.details === 'string' && x.details) lines.push(`Ayrıntı: ${x.details}`);
  if (typeof x.hint === 'string' && x.hint) lines.push(`İpucu: ${x.hint}`);

  return lines.join('\n');
}
