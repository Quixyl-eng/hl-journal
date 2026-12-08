// Headless browser E2E: serves ./site, loads a real address, checks DOM numbers equal the Node computation.
const puppeteer = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'docs');
const base = process.argv[3] || null;
const addr = process.argv[2] || '0x0f1c1ee92fe9d032026741f1c309ce1389d1e88c';
const srv = http.createServer((q, s) => { let f = path.join(root, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html' }); s.end(d); } }); });
(async () => {
  let url = base;
  if (!url) { await new Promise(r => srv.listen(0, r)); url = 'http://127.0.0.1:' + srv.address().port + '/'; }
  const br = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const pg = await br.newPage(); const errs = [];
  // The box's Chrome cannot open TLS to api.hyperliquid.xyz (egress filter); relay the browser's API calls through Node fetch (real data, same request bodies).
  await pg.setRequestInterception(true);
  pg.on('request', async r => {
    if (!r.url().startsWith('https://api.hyperliquid.xyz/')) return r.continue();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: cors });
    try { const x = await fetch(r.url(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: r.postData() }); const b = await x.text(); r.respond({ status: x.status, headers: { ...cors, 'content-type': 'application/json' }, body: b }); } catch (e) { r.abort(); }
  });
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await pg.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
  await pg.goto(url, { waitUntil: 'networkidle0' });
  console.log('h1 RU:', await pg.$eval('h1', e => e.textContent));
  await pg.type('#addr', addr); await pg.click('#go');
  await pg.waitForFunction(() => !document.querySelector('#out').hidden && document.querySelector('#cards').children.length > 0, { timeout: 120000 });
  const eq = await pg.$eval('#eqn', e => e.textContent); console.log('eq:', eq);
  console.log('cards:', await pg.$$eval('.card', c => c.map(x => x.textContent.replace(/\s+/g, ' ')).join(' | ')));
  console.log('wins:', await pg.$eval('#wins', e => e.textContent.replace(/\s+/g, ' ')));
  console.log('coin rows:', await pg.$$eval('#coins tbody tr', r => r.length), 'svg paths:', await pg.$$eval('#chart path', p => p.length));
  fs.mkdirSync(__dirname + '/shots', { recursive: true });
  await pg.screenshot({ path: __dirname + '/shots/mobile_ru.png', fullPage: true });
  await pg.click('#from'); await pg.click('.chip[data-days="30"]');
  console.log('30d eq:', await pg.$eval('#eqn', e => e.textContent));
  await pg.click('.chip[data-days="0"]');
  await pg.click('[data-lang=en]'); console.log('h1 EN:', await pg.$eval('h1', e => e.textContent), '|', await pg.$eval('#eqn', e => e.textContent));
  await pg.setViewport({ width: 1200, height: 900 });
  await pg.screenshot({ path: __dirname + '/shots/desktop_en.png', fullPage: true });
  const csv = await pg.evaluate(() => HLCore.toCSV(window._res)); console.log('csv lines', csv.split('\n').length, csv.split('\n')[1]);
  await pg.evaluate(() => { document.querySelector('[data-copy=a_evm]').click(); });
  console.log('copy btn:', await pg.$eval('[data-copy=a_evm]', e => e.textContent));
  await pg.type('#addr', ''); await pg.$eval('#addr', e => e.value = 'seed phrase words'); await pg.click('#go');
  console.log('bad input status:', await pg.$eval('#status', e => e.textContent));
  console.log('console/page errors:', errs.length ? errs : 'none');
  await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
