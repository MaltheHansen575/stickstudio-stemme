// node auto/next.test.cjs
const assert = require('assert'), { pick, slotsAround } = require('./next.cjs');
const H = [8, 10, 12, 14, 16, 17, 18, 20, 22, 0], cfg = { shortHours: H, longHours: [9], leadHours: 4 };
// et helt døgn med kørsler på skæve tidspunkter rammer alle 10 tidspunkter præcis én gang, vinter og sommer
for (const [day, off] of [['2026-12-26', 1], ['2027-06-26', 2]]) {
  const st = { slots: [] }, got = [];
  for (let t = Date.parse(day + 'T00:00:00+0' + off + ':00') + 60e3, e = t + 86400e3; t < e; t += 67 * 60e3) {
    const s = pick(cfg, st, { short: ['a'], long: [] }, t); if (s) { st.slots.push(s.slot); got.push(s) }
  }
  for (const h of H) { const k = `${day}T${String(h).padStart(2, '0')}`; assert.equal(got.filter(s => s.slot === k).length, 1, k); assert.equal(got.find(s => s.slot === k).publishAt, new Date(`${k}:00:00+0${off}:00`).toISOString()) }
}
assert.equal(pick(cfg, { slots: [] }, { short: [], long: [] }, Date.now()), null);
const nine = Date.parse('2026-12-26T09:10:00+01:00');
assert.equal(pick(cfg, {}, { short: ['a'], long: ['b'] }, nine).kind, 'long');
assert.equal(pick(cfg, {}, { short: ['a'], long: [] }, nine).slot, '2026-12-26T10');
assert.equal(slotsAround(cfg, Date.parse('2026-12-26T01:10:00+01:00')).length, 0);
console.log('ok');
