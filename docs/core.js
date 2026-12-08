/* HL Journal core: fetching + analysis. No dependencies, runs in browser and Node. */
(function (root) {
  'use strict';
  var API = 'https://api.hyperliquid.xyz/info';
  var STABLE = { USDC: 1, USDH: 1, USDT0: 1, USDE: 1, USDT: 1 };
  var EPS = 1e-9;

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function isAddress(s) { return /^0x[0-9a-fA-F]{40}$/.test((s || '').trim()); }

  async function post(body, fetchFn) {
    fetchFn = fetchFn || root.fetch.bind(root);
    var delay = 1500;
    for (var attempt = 0; attempt < 6; attempt++) {
      var res;
      try {
        res = await fetchFn(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } catch (e) {
        if (attempt === 5) throw new Error('network');
        await sleep(delay); delay *= 2; continue;
      }
      if (res.status === 429 || res.status >= 500) {
        if (attempt === 5) throw new Error('http ' + res.status);
        await sleep(delay); delay *= 2; continue;
      }
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json();
    }
  }

  /* userFillsByTime: ascending, max 2000 per page, only the 10000 most recent fills exist. */
  async function fetchFills(user, opts) {
    opts = opts || {};
    var start = opts.startTime || 0, seen = {}, all = [], pages = 0;
    for (;;) {
      var page = await post({ type: 'userFillsByTime', user: user, startTime: start }, opts.fetch);
      pages++;
      if (!Array.isArray(page)) throw new Error('bad response');
      var fresh = 0, last = start;
      for (var i = 0; i < page.length; i++) {
        var f = page[i], key = f.tid != null ? String(f.tid) : f.hash + '|' + f.oid + '|' + f.time + '|' + f.sz;
        if (f.time > last) last = f.time;
        if (!seen[key]) { seen[key] = 1; all.push(f); fresh++; }
      }
      if (opts.onProgress) opts.onProgress('fills', all.length, pages);
      if (page.length < 2000) break;
      start = fresh === 0 ? last + 1 : last;
      if (pages > 12) break;
    }
    all.sort(function (a, b) { return a.time - b.time; });
    return all;
  }

  /* userFunding: ascending, max 500 per page. */
  async function fetchFunding(user, opts) {
    opts = opts || {};
    var start = opts.startTime || 0, seen = {}, all = [], pages = 0;
    for (;;) {
      var page = await post({ type: 'userFunding', user: user, startTime: start }, opts.fetch);
      pages++;
      if (!Array.isArray(page)) throw new Error('bad response');
      var fresh = 0, last = start;
      for (var i = 0; i < page.length; i++) {
        var f = page[i], d = f.delta || {}, key = f.time + '|' + d.coin + '|' + d.usdc;
        if (f.time > last) last = f.time;
        if (!seen[key]) { seen[key] = 1; all.push({ time: f.time, coin: d.coin, usdc: parseFloat(d.usdc) || 0 }); fresh++; }
      }
      if (opts.onProgress) opts.onProgress('funding', all.length, pages);
      if (page.length < 500) break;
      start = fresh === 0 ? last + 1 : last;
      if (pages > 60) break;
    }
    all.sort(function (a, b) { return a.time - b.time; });
    return all;
  }

  function isSpot(coin) { return coin.charAt(0) === '@' || coin.indexOf('/') > -1; }

  /* Fee in USD. Spot fills may pay the fee in the base token: convert at fill price (approximation, flagged). */
  function feeUsd(f) {
    var fee = parseFloat(f.fee) || 0, tok = (f.feeToken || 'USDC').trim().toUpperCase();
    if (STABLE[tok]) return { v: fee, approx: false };
    return { v: fee * (parseFloat(f.px) || 0), approx: true };
  }

  function round10(x) { return Math.round(x * 1e10) / 1e10; }

  /*
   * analyze(fills, funding, {from, to, spot})
   * Returns totals, per-coin table, round-trip trade stats and an equity series.
   * net = gross (sum closedPnl) - fees + funding.
   */
  function analyze(fills, funding, o) {
    o = o || {};
    var from = o.from != null ? o.from : -Infinity, to = o.to != null ? o.to : Infinity, spot = !!o.spot;
    var F = fills.filter(function (f) { return f.time >= from && f.time <= to && (spot || !isSpot(f.coin)); });
    var G = (funding || []).filter(function (f) { return f.time >= from && f.time <= to && (spot || !isSpot(f.coin)); });
    F.sort(function (a, b) { return a.time - b.time; });

    var T = { gross: 0, fees: 0, funding: 0, net: 0, volume: 0, fills: F.length, maker: 0, taker: 0, approxFees: 0 };
    var coins = {};
    function C(c) {
      return coins[c] || (coins[c] = { coin: c, gross: 0, fees: 0, funding: 0, net: 0, volume: 0, fills: 0, trades: 0, winsGross: 0, winsFees: 0, winsFull: 0 });
    }
    var pos = {};      // per-coin open round trip
    var trips = [];
    var events = [];

    F.forEach(function (f) {
      var px = parseFloat(f.px) || 0, sz = parseFloat(f.sz) || 0, cp = parseFloat(f.closedPnl) || 0;
      var fe = feeUsd(f), notional = px * sz;
      T.gross += cp; T.fees += fe.v; T.volume += notional;
      if (fe.approx) T.approxFees++;
      if (f.crossed) T.taker++; else T.maker++;
      var c = C(f.coin);
      c.gross += cp; c.fees += fe.v; c.volume += notional; c.fills++;
      events.push({ t: f.time, g: cp, n: cp - fe.v });

      var start = parseFloat(f.startPosition) || 0, delta = f.side === 'B' ? sz : -sz;
      var end = round10(start + delta);
      var p = pos[f.coin];
      if (!p) { p = pos[f.coin] = { coin: f.coin, t0: f.time, gross: 0, fees: 0, partial: Math.abs(start) > EPS }; }
      else if (Math.abs(start) <= EPS && p.closed) { p = pos[f.coin] = { coin: f.coin, t0: f.time, gross: 0, fees: 0, partial: false }; }
      p.gross += cp; p.fees += fe.v; p.t1 = f.time;
      var closes = Math.abs(end) <= EPS || (start !== 0 && end !== 0 && (start > 0) !== (end > 0));
      if (closes) { p.closed = true; trips.push(p); delete pos[f.coin]; }
    });

    G.forEach(function (g) {
      T.funding += g.usdc; C(g.coin).funding += g.usdc;
      events.push({ t: g.time, g: 0, n: g.usdc });
    });

    // funding per round trip, by coin and time window
    var fByCoin = {};
    G.forEach(function (g) { (fByCoin[g.coin] = fByCoin[g.coin] || []).push(g); });
    var S = { trades: 0, winsGross: 0, winsFees: 0, winsFull: 0, partialSkipped: 0, open: Object.keys(pos).length };
    trips.forEach(function (p) {
      if (p.partial) { S.partialSkipped++; return; }
      var fund = 0; (fByCoin[p.coin] || []).forEach(function (g) { if (g.time >= p.t0 && g.time <= p.t1) fund += g.usdc; });
      var c = C(p.coin); c.trades++; S.trades++;
      if (p.gross > 0) { c.winsGross++; S.winsGross++; }
      if (p.gross - p.fees > 0) { c.winsFees++; S.winsFees++; }
      if (p.gross - p.fees + fund > 0) { c.winsFull++; S.winsFull++; }
    });

    T.net = T.gross - T.fees + T.funding;
    var list = Object.keys(coins).map(function (k) { var c = coins[k]; c.net = c.gross - c.fees + c.funding; return c; });
    list.sort(function (a, b) { return Math.abs(b.net) - Math.abs(a.net); });

    events.sort(function (a, b) { return a.t - b.t; });
    var cg = 0, cn = 0, eq = events.map(function (e) { cg += e.g; cn += e.n; return { t: e.t, g: cg, n: cn }; });
    if (eq.length > 600) { var step = eq.length / 600, out = []; for (var i = 0; i < 600; i++) out.push(eq[Math.floor(i * step)]); out.push(eq[eq.length - 1]); eq = out; }

    return {
      totals: T, perCoin: list, stats: S, equity: eq, fills: F, funding: G,
      range: F.length ? { t0: F[0].time, t1: F[F.length - 1].time } : null,
      feeShare: T.gross > 0 ? T.fees / T.gross : null,
      feeBps: T.volume > 0 ? T.fees / T.volume * 1e4 : null
    };
  }

  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }

  function toCSV(res) {
    var rows = [['type', 'time_utc', 'coin', 'dir', 'px', 'sz', 'gross_closedPnl', 'fee_usd', 'funding_usd', 'net']];
    res.fills.forEach(function (f) {
      var cp = parseFloat(f.closedPnl) || 0, fe = feeUsd(f).v;
      rows.push(['fill', new Date(f.time).toISOString(), f.coin, f.dir, f.px, f.sz, cp, fe, 0, cp - fe]);
    });
    res.funding.forEach(function (g) { rows.push(['funding', new Date(g.time).toISOString(), g.coin, '', '', '', 0, 0, g.usdc, g.usdc]); });
    rows.slice(1).sort(function (a, b) { return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0; });
    var head = rows.shift();
    rows.sort(function (a, b) { return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0; });
    return [head].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\n');
  }

  var api = { fetchFills: fetchFills, fetchFunding: fetchFunding, analyze: analyze, toCSV: toCSV, isAddress: isAddress, isSpot: isSpot, feeUsd: feeUsd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HLCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
