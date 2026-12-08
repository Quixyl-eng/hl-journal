(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var DEMO = '0x0f1c1ee92fe9d032026741f1c309ce1389d1e88c';

  var I18N = {
    ru: {
      h1: 'Сколько ваш PnL на Hyperliquid остаётся после комиссий',
      lead: 'Вставьте публичный адрес кошелька — журнал подтянет сделки и разделит результат на чистый PnL, комиссии и фандинг. Считается прямо в браузере.',
      go: 'Показать', demo: 'Показать пример (случайный публичный адрес из лидерборда)',
      safe: '🔒 Нужен только публичный адрес (0x…). Никогда не вводите сид-фразу или приватный ключ — сайт их не просит и не хранит. Только чтение, без бэкенда и аналитики.',
      from: 'С', to: 'По', all: 'всё', spot: 'включить спот (комиссии в токенах пересчитываются по цене сделки, приблизительно)',
      chart: 'Накопленный результат', lg_gross: 'до издержек (closedPnl)', lg_net: 'после комиссий и фандинга',
      bycoin: 'По монетам', csv: 'Скачать CSV', copy: 'Копировать', copied: 'Скопировано ✓',
      how_h: 'Как считается',
      how: [
        'Gross PnL — сумма closedPnl по сделкам (поле fills из публичного API Hyperliquid).',
        'Комиссии — сумма fee по сделкам (включая builder fee; отрицательная = ребейт мейкера). Комиссии в не-USDC токенах пересчитываются по цене сделки.',
        'Фандинг — выплаты/получения фандинга из userFunding, начиная с первой загруженной сделки.',
        'Net = Gross − Комиссии + Фандинг. Формула показана над карточками и сходится до копейки.',
        '«Сделка» = полный цикл позиции по монете (от нуля до нуля). Цикл, начавшийся до выбранного периода, не учитывается в счёте побед.',
        'Для спота счёт побед не считается (баланс токенов не привязан к циклам позиции).',
        'API Hyperliquid отдаёт максимум ~10 000 последних сделок — более давняя история недоступна.'
      ],
      sup_h: 'Поддержать проект', sup_p: 'Журнал бесплатный и без рекламы. Если он оказался полезным, можно отправить любую сумму USDC добровольно — это не подписка и ничего не открывает.',
      sup_warn: 'Проверяйте сеть: первый адрес — USDC в сети Base, второй — USDC в сети Solana. Отправка в другую сеть может привести к потере средств.',
      disc: 'Не является финансовой или инвестиционной рекомендацией. Данные берутся из публичного API Hyperliquid как есть и могут быть неполными; точность не гарантируется. Прошлые результаты не гарантируют будущих.',
      unofficial: 'Неофициальный инструмент, не связан с Hyperliquid.',
      loading_fills: 'Загружаю сделки… ', loading_fund: 'Загружаю фандинг… ', badaddr: 'Нужен адрес вида 0x и 40 hex-символов. Сид-фразы и ключи вводить нельзя.',
      neterr: 'Не удалось получить данные от Hyperliquid (лимит запросов или сеть). Попробуйте через минуту.',
      nodata: 'По этому адресу нет сделок за выбранный период (с текущими фильтрами).',
      eq: function (g, f, u, n) { return 'Gross <b>' + g + '</b> + Фандинг <b>' + u + '</b> − Комиссии <b>' + f + '</b> = Net <b>' + n + '</b>'; },
      c_gross: 'Gross PnL', c_fees: 'Комиссии', c_fund: 'Фандинг', c_net: 'Net PnL', c_share: 'Комиссии / Gross', c_bps: 'Комиссии, б.п. от оборота', c_vol: 'Оборот', c_fills: 'Сделок (fills)', c_mt: 'Мейкер / тейкер',
      share_na: 'Gross ≤ 0', wins_h: 'Победные сделки до и после издержек', wins_none: 'Нет закрытых циклов в периоде.',
      w1: 'до комиссий', w2: 'после комиссий', w3: 'после комиссий и фандинга',
      w_eaten: function (a, b, t) { return 'Из ' + t + ' закрытых сделок: ' + a + ' в плюсе до комиссий, ' + b + ' после. <b>Комиссии съели побед: ' + (a - b) + '</b>.'; },
      w_open: function (n, p) { return (n ? 'Открытых позиций: ' + n + '. ' : '') + (p ? 'Пропущено сделок, начавшихся до периода: ' + p + '.' : ''); },
      cap: function (d) { return '⚠ Самая ранняя загруженная сделка — ' + d + '. API Hyperliquid отдаёт только последние ~10 000 сделок, более ранняя история в расчёт не входит.'; },
      th: ['Монета', 'Gross', 'Комиссии', 'Фандинг', 'Net', 'Сделки', 'Победы gross→net', 'Fills']
    },
    en: {
      h1: 'How much of your Hyperliquid PnL survives fees',
      lead: 'Paste a public wallet address — the journal pulls your fills and splits the result into gross PnL, fees and funding. Everything is computed in your browser.',
      go: 'Analyze', demo: 'Show an example (random public leaderboard address)',
      safe: '🔒 Only a public address (0x…) is needed. Never enter a seed phrase or private key — this site never asks for or stores them. Read-only, no backend, no analytics.',
      from: 'From', to: 'To', all: 'all', spot: 'include spot (token-denominated fees converted at fill price, approximate)',
      chart: 'Cumulative result', lg_gross: 'before costs (closedPnl)', lg_net: 'after fees and funding',
      bycoin: 'By coin', csv: 'Download CSV', copy: 'Copy', copied: 'Copied ✓',
      how_h: 'How it is calculated',
      how: [
        'Gross PnL — sum of closedPnl over fills (public Hyperliquid API).',
        'Fees — sum of fee over fills (builder fee included; negative = maker rebate). Fees paid in non-USDC tokens are converted at the fill price.',
        'Funding — funding paid/received from userFunding, starting at the first loaded fill.',
        'Net = Gross − Fees + Funding. The equation is shown above the cards and reconciles exactly.',
        '“Trade” = a full position cycle on a coin (flat to flat). A cycle that began before the selected period is excluded from win counts.',
        'Spot: win counts are not computed (token balances are not position cycles).',
        'The Hyperliquid API returns at most the ~10,000 most recent fills — older history is unavailable.'
      ],
      sup_h: 'Support the project', sup_p: 'The journal is free and ad-free. If it helped, you can voluntarily send any amount of USDC — it is not a subscription and unlocks nothing.',
      sup_warn: 'Check the network: the first address is USDC on Base, the second is USDC on Solana. Sending on another network may lose your funds.',
      disc: 'Not financial or investment advice. Data comes from the public Hyperliquid API as-is and may be incomplete; accuracy is not guaranteed. Past results do not predict future results.',
      unofficial: 'Unofficial tool, not affiliated with Hyperliquid.',
      loading_fills: 'Loading fills… ', loading_fund: 'Loading funding… ', badaddr: 'Expected 0x followed by 40 hex characters. Seed phrases and keys must never be entered.',
      neterr: 'Could not fetch data from Hyperliquid (rate limit or network). Try again in a minute.',
      nodata: 'No fills for this address in the selected period (with current filters).',
      eq: function (g, f, u, n) { return 'Gross <b>' + g + '</b> + Funding <b>' + u + '</b> − Fees <b>' + f + '</b> = Net <b>' + n + '</b>'; },
      c_gross: 'Gross PnL', c_fees: 'Fees', c_fund: 'Funding', c_net: 'Net PnL', c_share: 'Fees / Gross', c_bps: 'Fees, bps of volume', c_vol: 'Volume', c_fills: 'Fills', c_mt: 'Maker / taker',
      share_na: 'Gross ≤ 0', wins_h: 'Winning trades before vs after costs', wins_none: 'No closed position cycles in the period.',
      w1: 'before fees', w2: 'after fees', w3: 'after fees and funding',
      w_eaten: function (a, b, t) { return 'Of ' + t + ' closed trades: ' + a + ' were winners before fees, ' + b + ' after — <b>' + (a - b) + ' wins eaten by fees</b>.'; },
      w_open: function (n, p) { return (n ? 'Open positions: ' + n + '. ' : '') + (p ? 'Skipped trades that began before the period: ' + p + '.' : ''); },
      cap: function (d) { return '⚠ Earliest loaded fill is ' + d + '. The Hyperliquid API only serves the ~10,000 most recent fills; earlier history is not included.'; },
      th: ['Coin', 'Gross', 'Fees', 'Funding', 'Net', 'Trades', 'Wins gross→net', 'Fills']
    }
  };

  var lang = 'ru';
  try { var sv = localStorage.getItem('hlj_lang'); if (sv === 'en' || sv === 'ru') lang = sv; } catch (e) {}
  var data = null; // {fills, funding}
  var sortKey = 'net';
  var T = function () { return I18N[lang]; };

  function money(x, sign) {
    var s = Math.abs(x).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (x < 0 ? '−' : (sign && x > 0 ? '+' : '')) + '$' + s;
  }
  function cls(x) { return x > 0 ? 'pos' : x < 0 ? 'neg' : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function status(msg, err) { var s = $('#status'); s.textContent = msg || ''; s.className = 'status' + (err ? ' err' : ''); }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { var v = T()[el.getAttribute('data-i18n')]; if (typeof v === 'string') el.textContent = v; });
    $('#how').innerHTML = T().how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    document.querySelectorAll('.lang button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === lang); });
    if (data) render();
  }

  function range() {
    var f = $('#from').value, t = $('#to').value;
    return { from: f ? Date.parse(f + 'T00:00:00Z') : null, to: t ? Date.parse(t + 'T23:59:59.999Z') : null, spot: $('#spot').checked };
  }

  function render() {
    var r = HLCore.analyze(data.fills, data.funding, range()), L = T(), t = r.totals;
    $('#out').hidden = false;
    var capEl = $('#cap');
    if (data.fills.length >= 9500) { capEl.hidden = false; capEl.textContent = L.cap(day(data.fills[0].time)); } else capEl.hidden = true;
    if (!r.fills.length && !r.funding.length) { $('#eqn').innerHTML = esc(L.nodata); $('#cards').innerHTML = ''; $('#wins').innerHTML = ''; $('#chart').innerHTML = ''; $('#coins').innerHTML = ''; r.csvOK = false; window._res = r; return; }
    $('#eqn').innerHTML = L.eq(money(t.gross), money(t.fees), money(t.funding), money(t.net));
    var cards = [
      [L.c_gross, money(t.gross), cls(t.gross)], [L.c_fees, money(t.fees), ''], [L.c_fund, money(t.funding), cls(t.funding)], [L.c_net, money(t.net), cls(t.net)],
      [L.c_share, r.feeShare == null ? L.share_na : (r.feeShare * 100).toFixed(1) + '%', r.feeShare > 0.5 ? 'neg' : ''],
      [L.c_bps, r.feeBps == null ? '—' : r.feeBps.toFixed(2), ''], [L.c_vol, '$' + Math.round(t.volume).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US'), ''],
      [L.c_fills, String(t.fills), ''], [L.c_mt, t.maker + ' / ' + t.taker, '']
    ];
    $('#cards').innerHTML = cards.map(function (c) { return '<div class="card"><small>' + esc(c[0]) + '</small><b class="' + c[2] + '">' + c[1] + '</b></div>'; }).join('');

    var S = r.stats, w = $('#wins');
    if (!S.trades) w.innerHTML = '<h2>' + esc(L.wins_h) + '</h2><p class="note" style="color:var(--mut)">' + esc(L.wins_none) + '</p>';
    else {
      var rows = [[L.w1, S.winsGross, ''], [L.w2, S.winsFees, 'b2'], [L.w3, S.winsFull, 'b3']].map(function (x) {
        var p = S.trades ? x[1] / S.trades * 100 : 0;
        return '<div class="row"><span class="n">' + esc(x[0]) + '</span><div class="bar ' + x[2] + '"><i style="width:' + p.toFixed(1) + '%"></i></div><span class="v">' + x[1] + '/' + S.trades + ' · ' + p.toFixed(0) + '%</span></div>';
      }).join('');
      w.innerHTML = '<h2>' + esc(L.wins_h) + '</h2>' + rows + '<p>' + L.w_eaten(S.winsGross, S.winsFees, S.trades) + '</p><p class="note" style="color:var(--mut)">' + esc(L.w_open(S.open, S.partialSkipped)) + '</p>';
    }
    drawChart(r.equity);
    drawCoins(r.perCoin);
    window._res = r;
  }

  function drawChart(eq) {
    var el = $('#chart');
    if (eq.length < 2) { el.innerHTML = ''; return; }
    var W = 900, H = 260, pl = 56, pr = 12, pt = 10, pb = 26;
    var t0 = eq[0].t, t1 = eq[eq.length - 1].t || t0 + 1, lo = 0, hi = 0;
    eq.forEach(function (p) { lo = Math.min(lo, p.g, p.n); hi = Math.max(hi, p.g, p.n); });
    if (hi === lo) { hi += 1; lo -= 1; }
    var X = function (t) { return pl + (t - t0) / ((t1 - t0) || 1) * (W - pl - pr); };
    var Y = function (v) { return pt + (hi - v) / (hi - lo) * (H - pt - pb); };
    var path = function (k) { return eq.map(function (p, i) { return (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p[k]).toFixed(1); }).join(''); };
    var grid = '';
    for (var i = 0; i <= 4; i++) { var v = lo + (hi - lo) * i / 4, y = Y(v); grid += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#1f2d3b"/><text x="' + (pl - 6) + '" y="' + (y + 4).toFixed(1) + '" fill="#8b9bab" font-size="11" text-anchor="end">' + Math.round(v).toLocaleString('en-US') + '</text>'; }
    var zero = '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#3a4b5c" stroke-dasharray="4 4"/>';
    var xl = '<text x="' + pl + '" y="' + (H - 6) + '" fill="#8b9bab" font-size="11">' + day(t0) + '</text><text x="' + (W - pr) + '" y="' + (H - 6) + '" fill="#8b9bab" font-size="11" text-anchor="end">' + day(t1) + '</text>';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="equity curve">' + grid + zero + xl + '<path d="' + path('g') + '" fill="none" stroke="#7aa2f7" stroke-width="2"/><path d="' + path('n') + '" fill="none" stroke="#45d4b0" stroke-width="2"/></svg>';
  }

  function drawCoins(list) {
    var L = T().th, keys = ['coin', 'gross', 'fees', 'funding', 'net', 'trades', 'winsGross', 'fills'];
    var l = list.slice().sort(function (a, b) { return sortKey === 'coin' ? a.coin.localeCompare(b.coin) : Math.abs(b[sortKey]) - Math.abs(a[sortKey]); });
    $('#coins').innerHTML = '<thead><tr>' + L.map(function (h, i) { return '<th data-k="' + keys[i] + '">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      l.map(function (c) {
        return '<tr><td>' + esc(c.coin) + '</td><td class="' + cls(c.gross) + '">' + money(c.gross) + '</td><td>' + money(c.fees) + '</td><td class="' + cls(c.funding) + '">' + money(c.funding) + '</td><td class="' + cls(c.net) + '">' + money(c.net) + '</td><td>' + c.trades + '</td><td>' + c.winsGross + '→' + c.winsFees + '</td><td>' + c.fills + '</td></tr>';
      }).join('') + '</tbody>';
  }

  async function load(addr) {
    addr = (addr || '').trim();
    if (!HLCore.isAddress(addr)) { status(T().badaddr, true); return; }
    addr = addr.toLowerCase();
    $('#go').disabled = true; $('#out').hidden = true;
    try {
      var L = T();
      var fills = await HLCore.fetchFills(addr, { onProgress: function (k, n) { status(L.loading_fills + n); } });
      var t0 = fills.length ? fills[0].time : Date.now();
      var funding = await HLCore.fetchFunding(addr, { startTime: t0, onProgress: function (k, n) { status(L.loading_fund + n); } });
      data = { fills: fills, funding: funding, addr: addr };
      $('#from').value = ''; $('#to').value = '';
      status('');
      render();
      try { history.replaceState(null, '', '?a=' + addr); } catch (e) {}
    } catch (e) { status(T().neterr, true); }
    $('#go').disabled = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang();
    $('#f').addEventListener('submit', function (e) { e.preventDefault(); load($('#addr').value); });
    $('#demo').addEventListener('click', function () { $('#addr').value = DEMO; load(DEMO); });
    document.querySelectorAll('.lang button').forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); try { localStorage.setItem('hlj_lang', lang); } catch (e) {} applyLang(); }); });
    ['#from', '#to', '#spot'].forEach(function (s) { $(s).addEventListener('change', function () { if (data) render(); }); });
    document.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!data) return; var d = +b.getAttribute('data-days');
        $('#to').value = ''; $('#from').value = d ? day(Date.now() - d * 864e5) : ''; render();
      });
    });
    $('#coins').addEventListener('click', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (k && window._res) { sortKey = k; drawCoins(window._res.perCoin); } });
    $('#csv').addEventListener('click', function () {
      if (!window._res) return;
      var blob = new Blob([HLCore.toCSV(window._res)], { type: 'text/csv' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'hl-journal-' + (data.addr || 'export').slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove();
    });
    document.querySelectorAll('.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var txt = document.getElementById(b.getAttribute('data-copy')).textContent.trim();
        var done = function () { b.textContent = T().copied; setTimeout(function () { b.textContent = T().copy; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done); else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
      });
    });
    var q = new URLSearchParams(location.search).get('a');
    if (q && HLCore.isAddress(q)) { $('#addr').value = q; load(q); }
  });
})();
