// Kullanım: node scripts/run.js <user|admin> <expo argümanları...>
// Örnek:    node scripts/run.js admin start --web --port 8082
const { spawn } = require('child_process');

const [variant, ...args] = process.argv.slice(2);
if (!['user', 'admin'].includes(variant)) {
  console.error('Kullanım: node scripts/run.js <user|admin> <expo argümanları>');
  process.exit(1);
}

const child = spawn('npx', ['expo', ...args], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, APP_VARIANT: variant },
});
child.on('exit', (code) => process.exit(code ?? 0));
