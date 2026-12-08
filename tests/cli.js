// Node check: fetch real data for an address, print totals and reconciliation.
const core = require('../docs/core.js');
(async () => {
  const addr = process.argv[2], spot = process.argv[3] === 'spot';
  const fills = await core.fetchFills(addr);
  const t0 = fills.length ? fills[0].time : 0;
  const funding = await core.fetchFunding(addr, { startTime: t0 });
  const r = core.analyze(fills, funding, { spot });
  const T = r.totals;
  console.log('fills fetched', fills.length, 'funding rows', funding.length, 'range', r.range && [new Date(r.range.t0).toISOString(), new Date(r.range.t1).toISOString()]);
  console.log('gross', T.gross.toFixed(4), 'fees', T.fees.toFixed(4), 'funding', T.funding.toFixed(4), 'net', T.net.toFixed(4));
  console.log('reconcile gross+funding-fees-net =', (T.gross + T.funding - T.fees - T.net).toExponential(2));
  // independent recomputation straight from raw rows
  let g = 0, fe = 0, fu = 0;
  fills.filter(f => spot || !core.isSpot(f.coin)).forEach(f => { g += +f.closedPnl; fe += core.feeUsd(f).v; });
  funding.filter(f => spot || !core.isSpot(f.coin)).forEach(f => fu += f.usdc);
  console.log('independent', g.toFixed(4), fe.toFixed(4), fu.toFixed(4), (g - fe + fu).toFixed(4));
  const perNet = r.perCoin.reduce((s, c) => s + c.net, 0);
  console.log('sum per-coin net', perNet.toFixed(4));
  console.log('stats', JSON.stringify(r.stats), 'feeShare', r.feeShare, 'bps', r.feeBps && r.feeBps.toFixed(2), 'maker/taker', T.maker, T.taker, 'approxFee fills', T.approxFees);
  console.log('top coins', r.perCoin.slice(0, 5).map(c => c.coin + ':' + c.net.toFixed(2)).join(' '));
  const eq = r.equity[r.equity.length - 1]; console.log('equity end', eq && eq.g.toFixed(4), eq && eq.n.toFixed(4));
})().catch(e => { console.error(e); process.exit(1); });
