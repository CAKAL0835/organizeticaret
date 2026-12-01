// Motor testleri için bellek içi, supabase-js benzeri sahte istemci.
// Yalnızca motorun kullandığı sorgu biçimlerini destekler.
import { randomBytes, randomUUID } from 'node:crypto';

type Row = Record<string, any>;
type Result = { data: any; error: { message: string } | null; count?: number | null };

const isIso = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v);
const cmp = (a: any, b: any) => {
  if (isIso(a) && isIso(b)) return new Date(a).getTime() - new Date(b).getTime();
  return a < b ? -1 : a > b ? 1 : 0;
};

export class FakeDb {
  tables: Record<string, Row[]> = {
    profiles: [], contacts: [], messages: [], videos: [], diary_entries: [], diary_recipients: [],
    deliveries: [], death_checks: [], engine_events: [], engine_settings: [{ id: 1, warning_days: [7, 14, 21, 28], decision_days: 30, min_hours_after_last_warning: 48, trusted_wait_days: 7, app_url: 'https://app.test' }]
  };
  now = new Date();

  from(table: string) {
    return new Query(this, table);
  }

  /** activate_deliveries SQL fonksiyonunun JS karşılığı (davranış testi için). */
  async rpc(name: string, args: Record<string, any>): Promise<Result> {
    if (name === 'activate_scheduled') return { data: 0, error: null };
    if (name !== 'activate_deliveries') return { data: null, error: { message: 'unknown rpc' } };
    const uid = args.p_user;
    let total = 0;
    const add = (row: Row, unique: (r: Row) => boolean) => {
      if (this.tables.deliveries.some(unique)) return;
      this.tables.deliveries.push({ id: randomUUID(), attempts: 0, last_error: null, sent_at: null, opened_at: null, created_at: this.now.toISOString(), token: randomBytes(24).toString('hex'), ...row });
      total++;
    };
    const items = [
      ...this.tables.messages.filter((m) => m.user_id === uid).map((m) => ({ kind: 'message', ...m })),
      ...this.tables.videos.filter((m) => m.user_id === uid).map((m) => ({ kind: 'video', ...m }))
    ];
    for (const it of items) {
      const chans: string[] = it.delivery_options?.length ? it.delivery_options : ['email'];
      for (const ch of chans) {
        const c = this.tables.contacts.find((x) => x.id === it.contact_id);
        const addr = ch === 'email' ? c?.email ?? '' : '';
        add(
          { user_id: uid, kind: it.kind, item_id: it.id, contact_id: it.contact_id, recipient_name: it.recipient_name, channel: ch, to_address: addr, scheduled_for: it.send_at ?? this.now.toISOString(), status: ch === 'email' && addr ? 'pending' : 'skipped' },
          (r) => r.kind === it.kind && r.item_id === it.id && r.contact_id === it.contact_id && r.channel === ch
        );
      }
    }
    if (this.tables.diary_entries.some((e) => e.user_id === uid)) {
      for (const dr of this.tables.diary_recipients.filter((x) => x.user_id === uid)) {
        const c = this.tables.contacts.find((x) => x.id === dr.contact_id)!;
        add(
          { user_id: uid, kind: 'diary', item_id: null, contact_id: c.id, recipient_name: c.name, channel: 'email', to_address: c.email, scheduled_for: this.now.toISOString(), status: c.email ? 'pending' : 'skipped' },
          (r) => r.kind === 'diary' && r.user_id === uid && r.contact_id === c.id
        );
      }
    }
    const p = this.tables.profiles.find((x) => x.id === uid)!;
    Object.assign(p, { engine_status: 'deceased', deceased_at: this.now.toISOString(), pending_since: null });
    this.tables.engine_events.push({ id: randomUUID(), user_id: uid, kind: 'deceased', detail: { deliveries: total }, created_at: this.now.toISOString() });
    return { data: total, error: null };
  }
}

class Query implements PromiseLike<Result> {
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private filters: ((r: Row) => boolean)[] = [];
  private payload: any;
  private orderBy: { col: string; asc: boolean } | null = null;
  private max: number | null = null;
  private wantCount = false;
  private head = false;
  private returning = false;
  private mode: 'many' | 'maybe' | 'single' = 'many';

  private db: FakeDb;
  private table: string;
  constructor(db: FakeDb, table: string) {
    this.db = db;
    this.table = table;
  }

  select(_cols?: string, opts?: { count?: string; head?: boolean }) {
    if (this.op === 'insert' || this.op === 'update') this.returning = true;
    else {
      this.wantCount = !!opts?.count;
      this.head = !!opts?.head;
    }
    return this;
  }
  insert(p: Row | Row[]) { this.op = 'insert'; this.payload = p; return this; }
  update(p: Row) { this.op = 'update'; this.payload = p; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c: string, v: any) { this.filters.push((r) => r[c] === v); return this; }
  neq(c: string, v: any) { this.filters.push((r) => r[c] !== v); return this; }
  in(c: string, vs: any[]) { this.filters.push((r) => vs.includes(r[c])); return this; }
  lte(c: string, v: any) { this.filters.push((r) => r[c] != null && cmp(r[c], v) <= 0); return this; }
  lt(c: string, v: any) { this.filters.push((r) => r[c] != null && cmp(r[c], v) < 0); return this; }
  or(expr: string) {
    const parts = expr.split(',').map((p) => {
      const m = p.match(/^([a-z_]+)\.(eq|lte|not\.is)\.(.*)$/)!;
      const [, col, op, val] = m;
      if (op === 'eq') return (r: Row) => String(r[col]) === val;
      if (op === 'lte') return (r: Row) => r[col] != null && cmp(r[col], val) <= 0;
      return (r: Row) => r[col] != null; // not.is.null
    });
    this.filters.push((r) => parts.some((f) => f(r)));
    return this;
  }
  order(col: string, o?: { ascending: boolean }) { this.orderBy = { col, asc: o?.ascending ?? true }; return this; }
  limit(n: number) { this.max = n; return this; }
  maybeSingle() { this.mode = 'maybe'; return this; }
  single() { this.mode = 'single'; return this; }

  private run(): Result {
    const rows = this.db.tables[this.table];
    const match = (r: Row) => this.filters.every((f) => f(r));
    const now = this.db.now.toISOString();
    if (this.op === 'insert') {
      const arr = Array.isArray(this.payload) ? this.payload : [this.payload];
      const made = arr.map((p) => {
        const r: Row = { id: randomUUID(), created_at: now, ...p };
        if (this.table === 'death_checks') Object.assign(r, { token: randomBytes(24).toString('hex'), status: 'pending', ...p });
        rows.push(r);
        return r;
      });
      return this.shape(this.returning ? made : null);
    }
    if (this.op === 'update') {
      const hit = rows.filter(match);
      hit.forEach((r) => Object.assign(r, this.payload));
      return this.shape(this.returning ? hit : null);
    }
    if (this.op === 'delete') {
      const keep = rows.filter((r) => !match(r));
      this.db.tables[this.table] = keep;
      return { data: null, error: null };
    }
    let out = rows.filter(match);
    if (this.orderBy) {
      const { col, asc } = this.orderBy;
      out = [...out].sort((a, b) => (asc ? 1 : -1) * cmp(a[col], b[col]));
    }
    if (this.max != null) out = out.slice(0, this.max);
    if (this.wantCount && this.head) return { data: null, error: null, count: out.length };
    return this.shape(out.map((r) => ({ ...r })));
  }

  private shape(data: Row[] | null): Result {
    if (data == null) return { data: null, error: null };
    if (this.mode === 'many') return { data, error: null };
    if (this.mode === 'maybe') return { data: data[0] ?? null, error: null };
    return data[0] ? { data: data[0], error: null } : { data: null, error: { message: 'no rows' } };
  }

  then<T1 = Result, T2 = never>(res?: ((v: Result) => T1 | PromiseLike<T1>) | null, rej?: ((e: unknown) => T2 | PromiseLike<T2>) | null) {
    return Promise.resolve(this.run()).then(res, rej);
  }
}
