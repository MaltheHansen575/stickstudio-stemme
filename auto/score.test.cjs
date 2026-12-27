const assert = require('assert'), { measure, judge } = require('./score.cjs');
const img = s => Uint8Array.from({ length: 90 * 160 }, (_, i) => (i * 7 + s * 61) % 256);
const d = { b: [['You wake up in a hospital.'], ['It ends here.']] };
const good = measure(Array.from({ length: 200 }, (_, i) => img(Math.floor(i / 8))));
assert(!judge(good, d).fail.length && good.secPerCut < 3);
const bad = measure([...Array(200)].map((_, i) => i < 4 ? new Uint8Array(14400).fill(250) : img(1)));
const r = judge(bad, { b: [['Hi.'], ['Would you? Comment.']] });
assert(r.fail.length === 2 && r.point < 70);
console.log('ok');
