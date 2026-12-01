const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export async function callFunction<T>(
  name: string,
  opts: { query?: Record<string, string>; body?: unknown } = {}
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const url = new URL(`${base}/${name}`);
  for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);
  try {
    const res = await fetch(url.toString(), {
      method: opts.body ? 'POST' : 'GET',
      headers: { apikey: anon, 'Content-Type': 'application/json' },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const data = (await res.json().catch(() => null)) as T | null;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
