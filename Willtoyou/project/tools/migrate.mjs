// Veritabanı değişikliklerini (supabase/migrations/*.sql) sırayla ve yalnızca bir kez uygular.
//   npm run db:migrate            -> bekleyenleri uygular
//   npm run db:migrate -- --list  -> durumu gösterir
// Gerekli: bir kez `npx supabase@2 login` (başka bir şey gerekmez).
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'supabase', 'migrations');
const REF = process.env.SUPABASE_PROJECT_REF || 'wjoymbjnixcqtweipnxc';
const NPX = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function query(sql, file) {
  // Boşluklu SQL Windows'ta parçalanmasın diye komut tek metin olarak, tırnaklı verilir
  const target = file ? `-f "${file}"` : `"${sql.replace(/"/g, '\\"')}"`;
  const cmd = `${NPX} --yes supabase@2 db query --linked --project-ref ${REF} ${target}`;
  const r = spawnSync(cmd, { cwd: ROOT, encoding: 'utf-8', shell: true });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  if (r.status !== 0 || /"_tag":\s*"Error"/.test(out)) throw new Error(out.slice(-600));
  return out;
}

const names = readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();
query('create table if not exists public.app_migrations (name text primary key, applied_at timestamptz not null default now()); alter table public.app_migrations enable row level security;');
const rows = query('select name from public.app_migrations order by name');
const applied = new Set([...rows.matchAll(/"name":\s*"([^"]+)"/g)].map((m) => m[1]));

if (process.argv.includes('--list')) {
  for (const n of names) console.log(`${applied.has(n) ? '✔ uygulandı' : '… bekliyor '}  ${n}`);
  process.exit(0);
}

const pending = names.filter((n) => !applied.has(n));
if (pending.length === 0) {
  console.log('Bekleyen veritabanı değişikliği yok.');
  process.exit(0);
}
for (const n of pending) {
  process.stdout.write(`Uygulanıyor: ${n} ... `);
  query('', join(DIR, n));
  query(`insert into public.app_migrations (name) values ('${n.replace(/'/g, "''")}') on conflict do nothing`);
  console.log('tamam');
}
