const puppeteer = require('puppeteer-core');
(async () => {
  const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const pg = await br.newPage();
  pg.on('console', m => console.log('console', m.type(), m.text())); pg.on('pageerror', e => console.log('pageerror', String(e)));
  pg.on('requestfailed', r => console.log('reqfailed', r.url(), r.failure() && r.failure().errorText));
  await pg.goto('about:blank');
  const r = await pg.evaluate(async () => { try { const x = await fetch('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'meta' }) }); return x.status; } catch (e) { return String(e); } });
  console.log('fetch from about:blank', r);
  await br.close();
})();
